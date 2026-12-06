// Petition record as stored in Firestore after a successful idCAT Mòbil signature.
// nom/cognom1/cognom2/nif come from VALId's getUserInfo — not self-reported.
// municipi/domicili are self-reported on the pre-form (VALId has no such data).
export type PetitionRecord = {
  nom: string;
  cognom1: string;
  cognom2: string;
  nif: string;           // Verified NIF/NIE from VALId (stored in plaintext for Parliament submission)
  nifHash: string;       // SHA-256 of uppercase NIF — used for dedup queries
  municipi: string;
  domicili: string;
  assuranceLevel: string;
  method: "idcatmobil";
  signatureCode: string;
  evidencePath: string;  // Cloud Storage path to the XAdES-T evidence file
  createdAt: unknown;    // Firestore Timestamp
};
