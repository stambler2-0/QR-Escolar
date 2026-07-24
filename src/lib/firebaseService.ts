import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  getDocs,
} from 'firebase/firestore';
import { db } from './firebase';
import { Student, AttendanceRecord, InstitutionConfig, DEFAULT_INSTITUTION_CONFIG } from '../types';
import { MOCK_STUDENTS } from '../data/mockStudents';

const STUDENTS_COLLECTION = 'students';
const ATTENDANCE_COLLECTION = 'attendance_records';
const SETTINGS_COLLECTION = 'settings';
const INSTITUTION_DOC_ID = 'institution_config';

/**
 * Escucha cambios en tiempo real en la colección 'students' de Firestore.
 * Si la colección está vacía, la inicializa con los estudiantes por defecto.
 */
export function subscribeStudents(onUpdate: (students: Student[]) => void): () => void {
  const studentsRef = collection(db, STUDENTS_COLLECTION);

  const unsubscribe = onSnapshot(
    studentsRef,
    async (snapshot) => {
      if (snapshot.empty) {
        // Inicializar Firestore con los estudiantes base si no hay datos
        try {
          const batch = writeBatch(db);
          MOCK_STUDENTS.forEach((student) => {
            const studentDoc = doc(db, STUDENTS_COLLECTION, student.id);
            batch.set(studentDoc, student);
          });
          await batch.commit();
        } catch (err) {
          console.error('Error al inicializar Firestore con estudiantes por defecto:', err);
        }
        onUpdate(MOCK_STUDENTS);
      } else {
        const studentList: Student[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            code: data.code || '',
            name: data.name || '',
            career: data.career || '',
            avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
            status: data.status === 'suspended' ? 'suspended' : 'active',
          };
        });
        onUpdate(studentList);
      }
    },
    (error) => {
      console.error('Firestore Error al escuchar estudiantes:', error);
      onUpdate(MOCK_STUDENTS);
    }
  );

  return unsubscribe;
}

/**
 * Agrega o actualiza un estudiante individual en Firestore.
 */
export async function addStudentToFirestore(student: Student): Promise<void> {
  try {
    const studentDoc = doc(db, STUDENTS_COLLECTION, student.id);
    await setDoc(studentDoc, student);
  } catch (err) {
    console.error('Error al agregar estudiante a Firestore:', err);
  }
}

/**
 * Agrega un lote de estudiantes a Firestore.
 */
export async function saveStudentsBatchToFirestore(studentsList: Student[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    studentsList.forEach((s) => {
      const studentDoc = doc(db, STUDENTS_COLLECTION, s.id);
      batch.set(studentDoc, s);
    });
    await batch.commit();
  } catch (err) {
    console.error('Error al guardar lote de estudiantes en Firestore:', err);
  }
}

/**
 * Elimina un estudiante de Firestore.
 */
export async function deleteStudentFromFirestore(studentId: string): Promise<void> {
  try {
    const studentDoc = doc(db, STUDENTS_COLLECTION, studentId);
    await deleteDoc(studentDoc);
  } catch (err) {
    console.error('Error al eliminar estudiante de Firestore:', err);
  }
}

/**
 * Escucha en tiempo real la colección 'attendance_records' de Firestore.
 */
export function subscribeAttendance(onUpdate: (records: AttendanceRecord[]) => void): () => void {
  const attendanceRef = collection(db, ATTENDANCE_COLLECTION);

  const unsubscribe = onSnapshot(
    attendanceRef,
    (snapshot) => {
      const recordList: AttendanceRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        let tsDate = new Date();
        if (data.timestamp?.toDate) {
          tsDate = data.timestamp.toDate();
        } else if (typeof data.timestamp === 'string') {
          tsDate = new Date(data.timestamp);
        } else if (typeof data.timestamp === 'number') {
          tsDate = new Date(data.timestamp);
        }

        return {
          id: d.id,
          studentId: data.studentId || '',
          studentName: data.studentName || '',
          studentCode: data.studentCode || '',
          career: data.career || '',
          type: data.type === 'exit' ? 'exit' : 'entry',
          timestamp: tsDate,
          syncedToFirebase: true,
          deviceSource: data.deviceSource || 'Arduino_HC05',
        };
      });

      // Ordenar por fecha descendente localmente
      recordList.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

      onUpdate(recordList);
    },
    (error) => {
      console.error('Firestore Error al escuchar asistencias:', error);
    }
  );

  return unsubscribe;
}

/**
 * Guarda una nueva asistencia escaneada en Firestore.
 */
export async function addAttendanceRecordToFirestore(record: AttendanceRecord): Promise<void> {
  try {
    const recordDoc = doc(db, ATTENDANCE_COLLECTION, record.id);
    await setDoc(recordDoc, {
      ...record,
      timestamp: record.timestamp.toISOString(),
      syncedToFirebase: true,
    });
  } catch (err) {
    console.error('Error al guardar asistencia en Firestore:', err);
  }
}

/**
 * Escucha en tiempo real la configuración de la institución (nombre y escudo) desde Firestore.
 */
export function subscribeInstitutionConfig(onUpdate: (config: InstitutionConfig) => void): () => void {
  const docRef = doc(db, SETTINGS_COLLECTION, INSTITUTION_DOC_ID);

  const unsubscribe = onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        onUpdate({
          name: data.name || DEFAULT_INSTITUTION_CONFIG.name,
          subtitle: data.subtitle || DEFAULT_INSTITUTION_CONFIG.subtitle,
          logoUrl: data.logoUrl || DEFAULT_INSTITUTION_CONFIG.logoUrl,
          shieldColor: data.shieldColor || DEFAULT_INSTITUTION_CONFIG.shieldColor,
        });
      } else {
        // Doc doesn't exist yet, save default
        setDoc(docRef, DEFAULT_INSTITUTION_CONFIG).catch((e) =>
          console.error('Error saving initial institution config:', e)
        );
        onUpdate(DEFAULT_INSTITUTION_CONFIG);
      }
    },
    (error) => {
      console.error('Firestore Error al escuchar configuración de institución:', error);
      onUpdate(DEFAULT_INSTITUTION_CONFIG);
    }
  );

  return unsubscribe;
}

/**
 * Actualiza el nombre del instituto y escudo en Firestore.
 */
export async function updateInstitutionConfigInFirestore(config: InstitutionConfig): Promise<void> {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, INSTITUTION_DOC_ID);
    await setDoc(docRef, config, { merge: true });
  } catch (err) {
    console.error('Error al actualizar configuración de institución en Firestore:', err);
  }
}

