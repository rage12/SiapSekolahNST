import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_INSTITUTION, OBSERVATIONS, SAMPLE_ASSESSMENTS, SUBTESTS } from '../data/nstData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { InstitutionProfile, ObservationId, StudentAssessment, SubtestId } from '../types/nst';

function clampString(val: string | undefined, max: number, fallback = ''): string {
  const s = (val ?? fallback).trim();
  return s.slice(0, max);
}

function sanitizeDate(val: string | undefined): string {
  if (val && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(val)) return val;
  return new Date().toISOString().slice(0, 10);
}

function sanitizeScores(scores: Record<SubtestId, number>): Record<SubtestId, number> {
  const out = {} as Record<SubtestId, number>;
  SUBTESTS.forEach((s) => {
    const raw = Math.round(Number(scores?.[s.id] ?? 0));
    out[s.id] = Math.max(0, Math.min(8, Number.isFinite(raw) ? raw : 0));
  });
  return out;
}

function sanitizeObservations(obs: Record<ObservationId, number>): Record<ObservationId, number> {
  const out = {} as Record<ObservationId, number>;
  OBSERVATIONS.forEach((o) => {
    const raw = Math.round(Number(obs?.[o.id] ?? 3));
    out[o.id] = Math.max(1, Math.min(4, Number.isFinite(raw) ? raw : 3));
  });
  return out;
}

function sanitizeDocId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `nst-${Date.now()}`;
}

export async function loadUserAssessments(uid: string): Promise<StudentAssessment[]> {
  const path = `users/${uid}/assessments`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const updated =
        data.updatedAt instanceof Timestamp
          ? data.updatedAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: d.id,
        studentName: String(data.studentName || ''),
        gender: data.gender === 'P' ? 'P' : 'L',
        birthDate: String(data.birthDate || ''),
        testDate: String(data.testDate || ''),
        schoolOrigin: String(data.schoolOrigin || ''),
        targetSchool: String(data.targetSchool || ''),
        parentName: String(data.parentName || ''),
        scores: sanitizeScores(data.scores),
        observations: sanitizeObservations(data.observations),
        examinerNotes: String(data.examinerNotes || ''),
        updatedAt: updated,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserAssessment(
  uid: string,
  assessment: StudentAssessment,
  isExisting: boolean
): Promise<StudentAssessment> {
  const safeId = sanitizeDocId(assessment.id);
  const path = `users/${uid}/assessments/${safeId}`;
  const docRef = doc(db, path);

  const sanitizedCore = {
    studentName: clampString(assessment.studentName, 120, 'Peserta Tanpa Nama') || 'Peserta Tanpa Nama',
    gender: assessment.gender === 'P' ? 'P' : 'L',
    birthDate: sanitizeDate(assessment.birthDate),
    testDate: sanitizeDate(assessment.testDate),
    schoolOrigin: clampString(assessment.schoolOrigin, 120),
    targetSchool: clampString(assessment.targetSchool, 120),
    parentName: clampString(assessment.parentName, 120),
    scores: sanitizeScores(assessment.scores),
    observations: sanitizeObservations(assessment.observations),
    examinerNotes: clampString(assessment.examinerNotes, 1000),
  } as const;

  try {
    if (isExisting) {
      await updateDoc(docRef, {
        ...sanitizedCore,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ownerId: uid,
        ...sanitizedCore,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ...assessment,
      id: safeId,
      ...sanitizedCore,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserAssessment(uid: string, assessmentId: string): Promise<void> {
  const safeId = sanitizeDocId(assessmentId);
  const path = `users/${uid}/assessments/${safeId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreSampleAssessments(uid: string): Promise<StudentAssessment[]> {
  const basePath = `users/${uid}/assessments`;
  try {
    const batch = writeBatch(db);
    const created: StudentAssessment[] = SAMPLE_ASSESSMENTS.map((sample) => {
      const safeId = sanitizeDocId(sample.id);
      const ref = doc(db, `${basePath}/${safeId}`);
      batch.set(ref, {
        ownerId: uid,
        studentName: clampString(sample.studentName, 120),
        gender: sample.gender,
        birthDate: sanitizeDate(sample.birthDate),
        testDate: sanitizeDate(sample.testDate),
        schoolOrigin: clampString(sample.schoolOrigin, 120),
        targetSchool: clampString(sample.targetSchool, 120),
        parentName: clampString(sample.parentName, 120),
        scores: sanitizeScores(sample.scores),
        observations: sanitizeObservations(sample.observations),
        examinerNotes: clampString(sample.examinerNotes, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ...sample, id: safeId, updatedAt: new Date().toISOString() };
    });
    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, basePath);
  }
}

export async function loadInstitutionSettings(uid: string): Promise<InstitutionProfile> {
  const path = `users/${uid}/settings/institution`;
  try {
    const snap = await getDoc(doc(db, path));
    if (!snap.exists()) return DEFAULT_INSTITUTION;
    const data = snap.data();
    return {
      institutionName: String(data.institutionName || DEFAULT_INSTITUTION.institutionName),
      address: String(data.address || DEFAULT_INSTITUTION.address),
      examinerName: String(data.examinerName || DEFAULT_INSTITUTION.examinerName),
      examinerTitle: String(data.examinerTitle || DEFAULT_INSTITUTION.examinerTitle),
      licenseNumber: String(data.licenseNumber || DEFAULT_INSTITUTION.licenseNumber),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveInstitutionSettings(
  uid: string,
  profile: InstitutionProfile
): Promise<InstitutionProfile> {
  const path = `users/${uid}/settings/institution`;
  const ref = doc(db, path);
  const sanitized = {
    institutionName:
      clampString(profile.institutionName, 150, DEFAULT_INSTITUTION.institutionName) ||
      DEFAULT_INSTITUTION.institutionName,
    address: clampString(profile.address, 250),
    examinerName:
      clampString(profile.examinerName, 120, DEFAULT_INSTITUTION.examinerName) ||
      DEFAULT_INSTITUTION.examinerName,
    examinerTitle: clampString(profile.examinerTitle, 120),
    licenseNumber: clampString(profile.licenseNumber, 80),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
