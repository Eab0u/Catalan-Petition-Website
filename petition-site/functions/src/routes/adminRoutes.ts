// Admin endpoints — require a valid Firebase Auth ID token with the admin
// custom claim set to true, OR a UID listed in the ADMIN_UIDS env var.
//
// To grant admin access to a user (run once in Cloud Shell or locally):
//   firebase auth:export doesn't work; use the Admin SDK or Firebase Console.
//   Programmatically:
//     admin.auth().setCustomUserClaims(uid, { admin: true })
//
// Alternatively, add the UID to the ADMIN_UIDS comma-separated env var.

import express from "express";
import * as admin from "firebase-admin";
import ExcelJS from "exceljs";

const router = express.Router();

async function verifyAdmin(req: express.Request, res: express.Response): Promise<string | null> {
  const authHeader = req.headers.authorization ?? "";
  const match = authHeader.match(/^Bearer (.+)$/);
  if (!match) {
    res.status(401).json({ error: "Missing auth token" });
    return null;
  }

  let decoded: admin.auth.DecodedIdToken;
  try {
    decoded = await admin.auth().verifyIdToken(match[1]);
  } catch {
    res.status(401).json({ error: "Invalid auth token" });
    return null;
  }

  const adminUids = (process.env.ADMIN_UIDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const isAdmin = decoded.admin === true || adminUids.includes(decoded.uid);
  if (!isAdmin) {
    res.status(403).json({ error: "Admin only" });
    return null;
  }

  return decoded.uid;
}

// GET /api/admin/export.xlsx
// Streams a formatted Excel workbook of all petition records. Excludes
// internal hash fields.
router.get("/export.xlsx", async (req, res) => {
  const uid = await verifyAdmin(req, res);
  if (!uid) return;

  try {
    const db = admin.firestore();
    const snap = await db.collection("petitions").orderBy("createdAt").get();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Peticions");

    sheet.columns = [
      { header: "Nom", key: "nom", width: 18 },
      { header: "Cognom 1", key: "cognom1", width: 18 },
      { header: "Cognom 2", key: "cognom2", width: 18 },
      { header: "NIF/NIE", key: "nif", width: 14 },
      { header: "Municipi", key: "municipi", width: 20 },
      { header: "Domicili", key: "domicili", width: 30 },
      { header: "Nivell de garantia", key: "assuranceLevel", width: 16 },
      { header: "Mètode", key: "method", width: 12 },
      { header: "Codi de signatura", key: "signatureCode", width: 26 },
      { header: "Ruta evidència", key: "evidencePath", width: 30 },
      { header: "Data", key: "createdAt", width: 22 },
    ];
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: "frozen", ySplit: 1 }];

    snap.forEach((doc) => {
      const d = doc.data() as Record<string, unknown>;
      const createdAt =
        d.createdAt instanceof admin.firestore.Timestamp
          ? (d.createdAt as admin.firestore.Timestamp).toDate().toISOString()
          : "";

      sheet.addRow({
        nom: d.nom,
        cognom1: d.cognom1,
        cognom2: d.cognom2,
        nif: d.nif,
        municipi: d.municipi,
        domicili: d.domicili,
        assuranceLevel: d.assuranceLevel,
        method: d.method,
        signatureCode: d.signatureCode,
        evidencePath: d.evidencePath,
        createdAt,
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="peticions-${Date.now()}.xlsx"`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("export.csv error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
