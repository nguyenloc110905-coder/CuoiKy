const admin = require('firebase-admin');
require('dotenv').config();

const serviceAccount = require('../../serviceAccountKey.json');

// Khởi tạo Firebase Admin SDK với Credentials thật
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id
    });
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
