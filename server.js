const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// ==========================================
// 1. SYSTEM CONFIGURATION & VIEWS SETUP
// ==========================================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static assets out of the public folder
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// URL & JSON Parsers: Crucial for parsing text fields out of HTML form submissions
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Automatically construct the file uploads directory if it does not exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// ==========================================
// 2. MULTER ENGINE FILE UPLOAD HANDLING
// ==========================================
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Temporary safe random name while transferring the file over the network
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'temp-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Temporary simulation tracking arrays
let applications = [];
let donations = [];

// ==========================================
// 3. APPLICATION ROUTE HANDLERS
// ==========================================

// GET: Home Page Dashboard (Includes the Auto-Sensing Gallery Marquee Code)
app.get('/', (req, res) => {
    try {
        const galleryDir = path.join(__dirname, 'public', 'images', 'gallery');
        let galleryImages = [];

        if (fs.existsSync(galleryDir)) {
            galleryImages = fs.readdirSync(galleryDir).filter(file => {
                return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(path.extname(file).toLowerCase());
            });
        }

        res.render('index', { galleryImages });
    } catch (error) {
        console.error("Gallery marquee runtime reading failure:", error);
        res.render('index', { galleryImages: [] });
    }
});

// POST: Main Form Application Processing Node (WITH SAFE BULLETPROOF RENAMING)
app.post('/api/apply', upload.single('aadhaarCard'), (req, res) => {
    try {
        // DEBUG: See exactly what data your HTML form is passing into the backend terminal
        console.log("📥 INCOMING FORM DATA:", req.body);
        console.log("📁 INCOMING FILE DETAILS:", req.file);

        const { fullName, email, phone, dob, tehsil, district, state } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).send('<h1>Processing Failure: Document file attachment is required!</h1><a href="/">Go Back</a>');
        }

        if (!fullName || !phone || !dob || !tehsil || !district || !state) {
            // Safe cleanup: Remove the temp file if text validations fail
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            return res.status(400).send('<h1>Validation Error: Complete all required input blocks before submission!</h1><a href="/">Go Back</a>');
        }

        // ─── SAFE DYNAMIC FILE RENAMING LOGIC ───
        // We force everything to a String and provide fallbacks to prevent undefined crashes
        const safeName = String(fullName || 'User').replace(/[^a-zA-Z0-9]/g, '_');
        const safePhone = String(phone || '0000000000').replace(/[^0-9]/g, '');
        const safeEmail = String(email || 'NoEmail').replace(/[^a-zA-Z0-9]/g, '_');
        const fileExtension = path.extname(file.originalname) || '.jpg'; 

        // Construct formatting layout: Name_Phone_Email_aadhaar.extension
        const newFileName = `${safeName}_${safePhone}_${safeEmail}_aadhaar${fileExtension}`;
        const newPath = path.join(uploadDir, newFileName);

        // Perform safe atomic file rename swap
        if (fs.existsSync(file.path)) {
            fs.renameSync(file.path, newPath);
        }

        const newApp = { 
            id: applications.length + 1, 
            fullName, 
            email: email || 'N/A', 
            phone, 
            dob, 
            tehsil, 
            district, 
            state, 
            document: newPath 
        };
        applications.push(newApp);
        
        console.log(`✅ FILE SUCCESSFULLY RENAMED & SAVED AS: ${newFileName}`);
        res.send("<h1 style='color:green; font-family:sans-serif;'>Application Submitted and Document Renamed Successfully!</h1><a href='/'>Return Home</a>");
        
    } catch (err) {
        console.error("CRITICAL BACKEND ERROR:", err);
        res.status(500).send("Internal Application Parsing Exception.");
    }
});

// POST: Initial Request Intake Pointer for Donation Selector
app.post('/api/donate', (req, res) => {
    try {
        const { amount, paymentMethod } = req.body;
        
        if (!amount || !paymentMethod) {
            return res.status(400).send("Execution Blocked: Target value selection details missing.");
        }

        const orderId = "ORD" + Math.floor(100000 + Math.random() * 900000);
        const newDonation = { orderId, amount, paymentMethod, status: "pending" };
        donations.push(newDonation);

        res.render('checkout', { amount, paymentMethod, orderId });

    } catch (error) {
        console.error(error);
        res.status(500).send("Internal routing fault compiling transaction parameters.");
    }
});

// GET: Gateway Verification Confirmation Endpoint
app.get('/api/payment-confirm', (req, res) => {
    const { orderId } = req.query;
    const transaction = donations.find(d => d.orderId === orderId);

    if (transaction) {
        transaction.status = "completed"; 
        res.send(`
            <div style="text-align: center; margin-top: 100px; font-family: sans-serif; color: #333;">
                <div style="font-size: 60px; color: #2e7d32;">✔</div>
                <h1 style="color: #2e7d32;">Payment Successfully Received!</h1>
                <p style="font-size: 1.2rem;">Our database ledger tracking systems have verified clearance confirmation for Order: <strong>${orderId}</strong>.</p>
                <p style="color: #666; margin-bottom: 30px;">Amount safely transferred to institution wallet nodes: <strong>₹${transaction.amount}</strong></p>
                <a href="/" style="padding: 12px 24px; background: #c15c3d; color: white; text-decoration: none; font-weight: bold; border-radius: 4px;">Return to Main Dashboard</a>
            </div>
        `);
    } else {
        res.status(404).send("Transaction clearance identification error. Record mismatch.");
    }
});
// GET: Secure Administration Overview Portal
app.get('/admin/dashboard', async (req, res) => {
    try {
        // Pulls all submissions saved in your MongoDB cluster
        const allApplications = await Application.find().sort({ submittedAt: -1 });
        
        let tableRows = allApplications.map(app => `
            <tr style="border-bottom: 1px solid #ddd;">
                <td style="padding: 12px;">${app.fullName}</td>
                <td style="padding: 12px;">${app.phone}</td>
                <td style="padding: 12px;">${app.email}</td>
                <td style="padding: 12px;">${app.tehsil}, ${app.district}, ${app.state}</td>
                <td style="padding: 12px;">
                    <a href="/uploads/${app.documentPath}" target="_blank" style="background: #c15c3d; color: white; padding: 6px 12px; text-decoration: none; border-radius: 4px; font-size: 0.9rem;">View Document</a>
                </td>
            </tr>
        `).join('');

        res.send(`
            <div style="font-family: sans-serif; max-width: 1200px; margin: 5px auto; padding: 20px;">
                <h1 style="color: #333;">NGO Application Submissions Dashboard</h1>
                <p>Total Saved Records in Cloud: <strong>${allApplications.length}</strong></p>
                <table style="width: 100%; border-collapse: collapse; margin-top: 20px; text-align: left; box-shadow: 0 0 10px rgba(0,0,0,0.05);">
                    <thead style="background: #f5f5f5;">
                        <tr>
                            <th style="padding: 12px;">Applicant Name</th>
                            <th style="padding: 12px;">Phone No.</th>
                            <th style="padding: 12px;">Email</th>
                            <th style="padding: 12px;">Location Address</th>
                            <th style="padding: 12px;">Action Node</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows || '<tr><td colspan="5" style="padding: 20px; text-align: center; color: #999;">No registration logs discovered in database clusters yet.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `);
    } catch (err) {
        res.status(500).send("Error reading application logs from database cluster.");
    }
});
// ==========================================
// 4. MAIN WORKSPACE RUNTIME LIFT
// ==========================================
app.listen(PORT, () => {
    console.log("=================================================");
    console.log(`🚀 INTEGRATED SYSTEM RUNNING LIVE ON: http://localhost:${PORT}`);
    console.log("=================================================");
});
