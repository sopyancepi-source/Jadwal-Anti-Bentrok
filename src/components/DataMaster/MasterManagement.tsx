import React, { useState } from 'react';
import { SchoolClass, Subject, Teacher, TeacherAssignment, GradeLevel } from '../../types';
import { User, BookOpen, Users, Link2, Plus, Trash2, Edit2, Check, AlertCircle } from 'lucide-react';

interface MasterManagementProps {
  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
  classes: SchoolClass[];
  setClasses: React.Dispatch<React.SetStateAction<SchoolClass[]>>;
  assignments: TeacherAssignment[];
  setAssignments: React.Dispatch<React.SetStateAction<TeacherAssignment[]>>;
}

const COLOR_PRESETS = [
  'bg-emerald-100 text-emerald-900 border-emerald-300',
  'bg-indigo-100 text-indigo-900 border-indigo-300',
  'bg-sky-100 text-sky-900 border-sky-300',
  'bg-purple-100 text-purple-900 border-purple-300',
  'bg-amber-100 text-amber-900 border-amber-300',
  'bg-red-100 text-red-900 border-red-300',
  'bg-pink-100 text-pink-900 border-pink-300',
  'bg-teal-100 text-teal-900 border-teal-300',
  'bg-orange-100 text-orange-900 border-orange-300',
  'bg-cyan-100 text-cyan-900 border-cyan-300',
  'bg-lime-100 text-lime-900 border-lime-300',
];

export const MasterManagement: React.FC<MasterManagementProps> = ({
  teachers,
  setTeachers,
  subjects,
  setSubjects,
  classes,
  setClasses,
  assignments,
  setAssignments,
}) => {
  const [subTab, setSubTab] = useState<'teachers' | 'subjects' | 'classes' | 'assignments'>('assignments');

  // Form States
  // 1. Teacher Form
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherSatminkal, setNewTeacherSatminkal] = useState<'satminkal' | 'non_satminkal'>('satminkal');
  const [selectedSubjectIdsForTeacher, setSelectedSubjectIdsForTeacher] = useState<string[]>([]);

  // Helper to generate teacher abbreviation code automatically
  const generateTeacherCode = (fullName: string): string => {
    const cleaned = fullName
      .replace(/(Drs\.|Dra\.|Ir\.|Prof\.|Dr\.|M\.Pd\.|S\.Pd\.|S\.Si\.|S\.T\.|M\.Hum\.|S\.Or\.|S\.Sn\.|S\.Ag\.|M\.Si\.|M\.T\.|S\.Kom\.)/gi, '')
      .trim();
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[1].slice(0, 2)).toUpperCase();
    } else if (words.length === 1) {
      return words[0].slice(0, 3).toUpperCase();
    }
    return fullName.slice(0, 3).toUpperCase();
  };

  // 2. Subject Form
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectHours, setNewSubjectHours] = useState('4');
  const [newSubjectColor, setNewSubjectColor] = useState(COLOR_PRESETS[0]);

  // 3. Class Form
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState<GradeLevel>('7');

  // 4. Assignment Form
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [assignmentHours, setAssignmentHours] = useState('4');

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: 'teacher' | 'subject' | 'class' | 'assignment';
    id: string;
    title: string;
    description: string;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Edit States
  const [editingAssignment, setEditingAssignment] = useState<TeacherAssignment | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);

  const handleSaveEditAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssignment) return;
    setAssignments(assignments.map((a) => (a.id === editingAssignment.id ? editingAssignment : a)));
    setEditingAssignment(null);
    showToast('Data pengampuan berhasil diperbarui.');
  };

  const handleSaveEditTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    const updatedCode = generateTeacherCode(editingTeacher.name);
    const updated = { ...editingTeacher, code: updatedCode };
    setTeachers(teachers.map((t) => (t.id === editingTeacher.id ? updated : t)));
    setEditingTeacher(null);
    showToast(`Data guru "${updated.name}" berhasil diperbarui.`);
  };

  const handleSaveEditSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;
    const updatedCode = editingSubject.name.trim().slice(0, 4).toUpperCase();
    const updated = { ...editingSubject, code: updatedCode };
    setSubjects(subjects.map((s) => (s.id === editingSubject.id ? updated : s)));
    setEditingSubject(null);
    showToast(`Data mata pelajaran "${updated.name}" berhasil diperbarui.`);
  };

  const handleSaveEditClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass) return;
    setClasses(classes.map((c) => (c.id === editingClass.id ? editingClass : c)));
    setEditingClass(null);
    showToast(`Data kelas "${editingClass.name}" berhasil diperbarui.`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const triggerDeleteModal = (
    type: 'teacher' | 'subject' | 'class' | 'assignment',
    id: string,
    title: string,
    description: string
  ) => {
    setDeleteModal({
      isOpen: true,
      type,
      id,
      title,
      description,
    });
  };

  const confirmDelete = () => {
    if (!deleteModal) return;

    const { type, id, title } = deleteModal;

    if (type === 'teacher') {
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      setAssignments((prev) => prev.filter((a) => a.teacherId !== id));
    } else if (type === 'subject') {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      setAssignments((prev) => prev.filter((a) => a.subjectId !== id));
    } else if (type === 'class') {
      setClasses((prev) => prev.filter((c) => c.id !== id));
      setAssignments((prev) => prev.filter((a) => a.classId !== id));
    } else if (type === 'assignment') {
      setAssignments((prev) => prev.filter((a) => a.id !== id));
    }

    showToast(`"${title}" berhasil dihapus.`);
    setDeleteModal(null);
  };

  // Add Teacher Handler
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName.trim()) return;

    const code = generateTeacherCode(newTeacherName);
    const newT: Teacher = {
      id: `t-${Date.now()}`,
      name: newTeacherName.trim(),
      code,
      subjectIds: selectedSubjectIdsForTeacher,
      statusSatminkal: newTeacherSatminkal,
    };

    setTeachers([...teachers, newT]);
    setNewTeacherName('');
    setNewTeacherSatminkal('satminkal');
    setSelectedSubjectIdsForTeacher([]);
    showToast(`Guru "${newT.name}" (${newTeacherSatminkal === 'non_satminkal' ? 'Non Satminkal' : 'Satminkal'}) berhasil ditambahkan.`);
  };

  // Add Subject Handler
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    const name = newSubjectName.trim();
    const words = name.split(/\s+/).filter(Boolean);
    let code = '';
    if (words.length > 1) {
      code = words.map((w) => w[0]).join('').toUpperCase().slice(0, 5);
    } else {
      code = name.slice(0, 4).toUpperCase();
    }

    const hours = parseInt(newSubjectHours) || 4;

    const newS: Subject = {
      id: `s-${Date.now()}`,
      name,
      code,
      hoursPerWeek: hours,
      color: newSubjectColor,
    };

    setSubjects([...subjects, newS]);
    setNewSubjectName('');
    setNewSubjectHours('4');
    showToast(`Mata pelajaran "${newS.name}" (${hours} JP/minggu) berhasil ditambahkan.`);
  };

  // Add Class Handler
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newC: SchoolClass = {
      id: `c-${Date.now()}`,
      name: newClassName.trim().toUpperCase(),
      grade: newClassGrade,
    };

    setClasses([...classes, newC]);
    setNewClassName('');
    showToast(`Kelas ${newC.name} berhasil ditambahkan.`);
  };

  // Add Assignment Handler
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!selectedTeacherId || !selectedSubjectId || selectedClassIds.length === 0) {
      setFormError('Pilih Guru, Mata Pelajaran, dan minimal 1 Target Kelas terlebih dahulu.');
      return;
    }

    const hours = parseInt(assignmentHours, 10) || 2;
    let newAssignments = [...assignments];
    let updatedCount = 0;
    let createdCount = 0;

    selectedClassIds.forEach((classId) => {
      const existingIndex = newAssignments.findIndex(
        (a) => a.teacherId === selectedTeacherId && a.subjectId === selectedSubjectId && a.classId === classId
      );

      if (existingIndex >= 0) {
        newAssignments[existingIndex] = {
          ...newAssignments[existingIndex],
          targetHours: hours,
        };
        updatedCount++;
      } else {
        newAssignments.push({
          id: `a-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          teacherId: selectedTeacherId,
          subjectId: selectedSubjectId,
          classId: classId,
          targetHours: hours,
        });
        createdCount++;
      }
    });

    setAssignments(newAssignments);
    showToast(
      `Pengampuan berhasil disimpan untuk ${selectedClassIds.length} kelas (${createdCount} baru, ${updatedCount} diperbarui).`
    );
    setSelectedClassIds([]);
  };

  return (
    <div className="space-y-6">
      
      {/* Sub tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl p-2 gap-2 overflow-x-auto shadow-sm">
        <button
          onClick={() => setSubTab('assignments')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            subTab === 'assignments'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Link2 className="w-4 h-4" />
          <span>Pengampuan Guru & Mapel</span>
          <span className="ml-1 px-1.5 py-0.5 text-xs bg-indigo-500/30 rounded-full">
            {assignments.length}
          </span>
        </button>

        <button
          onClick={() => setSubTab('teachers')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            subTab === 'teachers'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Data Guru ({teachers.length})</span>
        </button>

        <button
          onClick={() => setSubTab('subjects')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            subTab === 'subjects'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Mata Pelajaran ({subjects.length})</span>
        </button>

        <button
          onClick={() => setSubTab('classes')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            subTab === 'classes'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Daftar Kelas ({classes.length})</span>
        </button>
      </div>

      {/* 1. TAB PENGAMPUAN GURU */}
      {subTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Assignment Form */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h3 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
              <Link2 className="w-5 h-5 text-indigo-600" />
              <span>Tambah / Set Pengampuan</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Tentukan guru yang mengampu mata pelajaran di kelas tertentu dan alokasi Jam Pelajaran (JP).
            </p>

            <form onSubmit={handleAddAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Guru Pengampu</label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">-- Pilih Guru --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      [{t.code}] {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    const subjId = e.target.value;
                    setSelectedSubjectId(subjId);
                    const foundSubj = subjects.find((s) => s.id === subjId);
                    if (foundSubj && foundSubj.hoursPerWeek) {
                      setAssignmentHours(foundSubj.hoursPerWeek.toString());
                    }
                  }}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">-- Pilih Mata Pelajaran --</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.code}] {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Target Kelas
                    <span className="text-slate-400 font-normal ml-1">
                      ({selectedClassIds.length} dipilih)
                    </span>
                  </label>
                  {classes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedClassIds.length === classes.length) {
                          setSelectedClassIds([]);
                        } else {
                          setSelectedClassIds(classes.map((c) => c.id));
                        }
                      }}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      {selectedClassIds.length === classes.length ? 'Batal Semua' : 'Pilih Semua'}
                    </button>
                  )}
                </div>

                {classes.length > 0 && (
                  <div className="flex items-center gap-1.5 mb-2 overflow-x-auto pb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Tingkat:</span>
                    {(['7', '8', '9'] as GradeLevel[]).map((grd) => {
                      const gradeClasses = classes.filter((c) => c.grade === grd);
                      if (gradeClasses.length === 0) return null;
                      const allGradeSelected = gradeClasses.every((c) => selectedClassIds.includes(c.id));
                      return (
                        <button
                          key={grd}
                          type="button"
                          onClick={() => {
                            const gradeClassIds = gradeClasses.map((c) => c.id);
                            if (allGradeSelected) {
                              setSelectedClassIds(selectedClassIds.filter((id) => !gradeClassIds.includes(id)));
                            } else {
                              const combined = Array.from(new Set([...selectedClassIds, ...gradeClassIds]));
                              setSelectedClassIds(combined);
                            }
                          }}
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border transition-all cursor-pointer shrink-0 ${
                            allGradeSelected
                              ? 'bg-indigo-100 text-indigo-800 border-indigo-300 font-bold'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          Kelas {grd} ({gradeClasses.length})
                        </button>
                      );
                    })}
                  </div>
                )}

                {classes.length === 0 ? (
                  <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                    Belum ada data kelas. Silakan buat Kelas terlebih dahulu.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-300">
                    {classes.map((c) => {
                      const isSelected = selectedClassIds.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer border transition-all ${
                            isSelected
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-900 font-bold shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedClassIds([...selectedClassIds, c.id]);
                                } else {
                                  setSelectedClassIds(selectedClassIds.filter((id) => id !== c.id));
                                }
                              }}
                              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                            />
                            <span>Kelas {c.name}</span>
                          </div>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                            Tingkat {c.grade}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Jam / Minggu (JP)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={assignmentHours}
                  onChange={(e) => setAssignmentHours(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Pengampuan</span>
              </button>
            </form>
          </div>

          {/* List of Assignments */}
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">Daftar Pengampuan Guru</h3>
                <p className="text-xs text-slate-500">Total {assignments.length} entri pengampuan pelajaran</p>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[550px] overflow-y-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 sticky top-0 z-10 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Kelas</th>
                    <th className="p-3">Mata Pelajaran</th>
                    <th className="p-3">Guru Pengampu</th>
                    <th className="p-3 text-center">Beban JP</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((asg) => {
                    const cls = classes.find((c) => c.id === asg.classId);
                    const sbj = subjects.find((s) => s.id === asg.subjectId);
                    const tchr = teachers.find((t) => t.id === asg.teacherId);

                    return (
                      <tr key={asg.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-bold text-slate-800">
                          <span className="bg-slate-200 text-slate-800 px-2 py-1 rounded-md">
                            {cls?.name || 'Unknown'}
                          </span>
                        </td>
                        <td className="p-3 font-medium">
                          <span className={`px-2 py-0.5 rounded border text-xs font-semibold ${sbj?.color || 'bg-slate-100'}`}>
                            {sbj?.name || 'Unknown'}
                          </span>
                        </td>
                        <td className="p-3 font-medium text-slate-700">
                          {tchr?.name} <span className="text-slate-400">({tchr?.code})</span>
                        </td>
                        <td className="p-3 text-center font-bold text-indigo-600 bg-indigo-50/50">
                          {asg.targetHours} JP
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              type="button"
                              onClick={() => setEditingAssignment(asg)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Pengampuan"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                triggerDeleteModal(
                                  'assignment',
                                  asg.id,
                                  `Pengampuan ${sbj?.name || 'Mapel'} (${cls?.name || 'Kelas'})`,
                                  `Menghapus pengampuan ${tchr?.name || 'Guru'} untuk ${sbj?.name || 'Mapel'} di Kelas ${cls?.name || ''}.`
                                )
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Pengampuan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {assignments.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        Belum ada data pengampuan. Klik &quot;Reset / Preset SMP&quot; untuk mengisi data otomatis.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. TAB DATA GURU */}
      {subTab === 'teachers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h3 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              <span>Tambah Guru Baru</span>
            </h3>

            <form onSubmit={handleAddTeacher} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  placeholder="Contoh: Drs. Budi Santoso, M.Pd."
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status Satminkal</label>
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      newTeacherSatminkal === 'satminkal'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-200 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="satminkalType"
                      value="satminkal"
                      checked={newTeacherSatminkal === 'satminkal'}
                      onChange={() => setNewTeacherSatminkal('satminkal')}
                      className="sr-only"
                    />
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Satminkal (Induk)</span>
                  </label>

                  <label
                    className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      newTeacherSatminkal === 'non_satminkal'
                        ? 'bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-200 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="satminkalType"
                      value="non_satminkal"
                      checked={newTeacherSatminkal === 'non_satminkal'}
                      onChange={() => setNewTeacherSatminkal('non_satminkal')}
                      className="sr-only"
                    />
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>Non Satminkal</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mata Pelajaran yang Diampu
                  <span className="text-slate-400 font-normal ml-1">(Bisa pilih lebih dari 1)</span>
                </label>
                {subjects.length === 0 ? (
                  <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                    Belum ada mata pelajaran. Silakan buat Mata Pelajaran terlebih dahulu di tab &quot;Mata Pelajaran&quot;.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-52 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-300">
                    {subjects.map((subj) => {
                      const isSelected = selectedSubjectIdsForTeacher.includes(subj.id);
                      return (
                        <label
                          key={subj.id}
                          className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer border transition-all ${
                            isSelected
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-900 font-bold shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedSubjectIdsForTeacher([...selectedSubjectIdsForTeacher, subj.id]);
                                } else {
                                  setSelectedSubjectIdsForTeacher(
                                    selectedSubjectIdsForTeacher.filter((id) => id !== subj.id)
                                  );
                                }
                              }}
                              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                            />
                            <span>{subj.name}</span>
                          </div>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                            {subj.code}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Guru</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-base font-bold text-slate-800 mb-4">Daftar Guru ({teachers.length})</h3>
            
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Kode</th>
                    <th className="p-3">Nama Guru</th>
                    <th className="p-3">Status Satminkal</th>
                    <th className="p-3">Mata Pelajaran Diampu</th>
                    <th className="p-3">Total Beban Mengajar</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.map((t) => {
                    const totalHoursAssigned = assignments
                      .filter((a) => a.teacherId === t.id)
                      .reduce((sum, a) => sum + a.targetHours, 0);

                    const teacherSubjectIds = t.subjectIds || Array.from(new Set(assignments.filter((a) => a.teacherId === t.id).map((a) => a.subjectId)));
                    const taughtSubjects = subjects.filter((s) => teacherSubjectIds.includes(s.id));

                    return (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-indigo-600">{t.code}</td>
                        <td className="p-3 font-semibold text-slate-800">{t.name}</td>
                        <td className="p-3">
                          {t.statusSatminkal === 'non_satminkal' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              Non Satminkal
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Satminkal
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {taughtSubjects.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {taughtSubjects.map((sbj) => (
                                <span
                                  key={sbj.id}
                                  className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border ${sbj.color}`}
                                >
                                  {sbj.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">- Belum diset -</span>
                          )}
                        </td>
                        <td className="p-3 font-bold text-slate-700">
                          {totalHoursAssigned} JP
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              type="button"
                              onClick={() => setEditingTeacher(t)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Guru"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                triggerDeleteModal(
                                  'teacher',
                                  t.id,
                                  t.name,
                                  `Menghapus guru "${t.name}" juga akan menghapus semua jadwal pengampuan guru ini.`
                                )
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Guru"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB DATA MATA PELAJARAN */}
      {subTab === 'subjects' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h3 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>Tambah Mata Pelajaran</span>
            </h3>

            <form onSubmit={handleAddSubject} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Mata Pelajaran</label>
                <input
                  type="text"
                  placeholder="Contoh: Matematika"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Jam per Minggu (JP)</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  placeholder="Contoh: 4"
                  value={newSubjectHours}
                  onChange={(e) => setNewSubjectHours(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Warna Badge Tampilan</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {COLOR_PRESETS.map((colorClass) => (
                    <button
                      key={colorClass}
                      type="button"
                      onClick={() => setNewSubjectColor(colorClass)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${colorClass} ${
                        newSubjectColor === colorClass ? 'scale-110 border-indigo-600 ring-2 ring-indigo-300' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Pelajaran</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-base font-bold text-slate-800 mb-4">Daftar Mata Pelajaran ({subjects.length})</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subjects.map((s) => (
                <div
                  key={s.id}
                  className={`p-3 rounded-xl border flex items-center justify-between shadow-xs ${s.color}`}
                >
                  <div>
                    <div className="font-bold text-sm">{s.name}</div>
                    <div className="text-xs opacity-80 mt-0.5 flex items-center space-x-1.5">
                      <span className="font-mono bg-black/10 px-1.5 py-0.5 rounded text-[11px] font-semibold">{s.code}</span>
                      <span>•</span>
                      <span className="font-medium">{s.hoursPerWeek || 4} JP / minggu</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => setEditingSubject(s)}
                      className="p-1.5 text-slate-600 hover:text-indigo-700 hover:bg-indigo-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Edit Mata Pelajaran"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDeleteModal(
                          'subject',
                          s.id,
                          s.name,
                          `Menghapus mata pelajaran "${s.name}" juga akan menghapus semua pengampuan terkait.`
                        )
                      }
                      className="p-1.5 text-slate-600 hover:text-red-700 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Hapus Mata Pelajaran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. TAB DATA KELAS */}
      {subTab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h3 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              <span>Tambah Kelas</span>
            </h3>

            <form onSubmit={handleAddClass} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tingkat Kelas</label>
                <select
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value as GradeLevel)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="7">Kelas 7 (Tingkat VII)</option>
                  <option value="8">Kelas 8 (Tingkat VIII)</option>
                  <option value="9">Kelas 9 (Tingkat IX)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kelas</label>
                <input
                  type="text"
                  placeholder="Contoh: 7C atau 8A"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 uppercase"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Kelas</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-base font-bold text-slate-800 mb-4">Daftar Rombongan Belajar (Kelas)</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(['7', '8', '9'] as GradeLevel[]).map((grade) => {
                const gradeClasses = classes.filter((c) => c.grade === grade);
                return (
                  <div key={grade} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-sm text-indigo-900 border-b border-slate-200 pb-2 mb-3">
                      Tingkat Kelas {grade} ({gradeClasses.length} Kelas)
                    </h4>
                    <div className="space-y-2">
                      {gradeClasses.map((c) => (
                        <div
                          key={c.id}
                          className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between shadow-2xs"
                        >
                          <span className="font-bold text-slate-800">Kelas {c.name}</span>
                          <div className="flex items-center space-x-1">
                            <button
                              type="button"
                              onClick={() => setEditingClass(c)}
                              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors cursor-pointer"
                              title="Edit Kelas"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                triggerDeleteModal(
                                  'class',
                                  c.id,
                                  `Kelas ${c.name}`,
                                  `Menghapus "Kelas ${c.name}" juga akan menghapus semua pengampuan di kelas ini.`
                                )
                              }
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Hapus Kelas"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {gradeClasses.length === 0 && (
                        <p className="text-xs text-slate-400 italic">Belum ada kelas</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Edit Assignment Modal */}
      {editingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                <span>Edit Data Pengampuan</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingAssignment(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Guru Pengampu</label>
                <select
                  value={editingAssignment.teacherId}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, teacherId: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      [{t.code}] {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
                <select
                  value={editingAssignment.subjectId}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, subjectId: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.code}] {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Kelas</label>
                <select
                  value={editingAssignment.classId}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, classId: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Kelas {c.name} (Tingkat {c.grade})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Jam / Minggu (JP)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={editingAssignment.targetHours}
                  onChange={(e) => setEditingAssignment({ ...editingAssignment, targetHours: parseInt(e.target.value) || 1 })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingAssignment(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {editingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                <span>Edit Data Guru</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingTeacher(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditTeacher} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={editingTeacher.name}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, name: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status Satminkal</label>
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      (editingTeacher.statusSatminkal || 'satminkal') === 'satminkal'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-200 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="editSatminkalType"
                      value="satminkal"
                      checked={(editingTeacher.statusSatminkal || 'satminkal') === 'satminkal'}
                      onChange={() => setEditingTeacher({ ...editingTeacher, statusSatminkal: 'satminkal' })}
                      className="sr-only"
                    />
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Satminkal (Induk)</span>
                  </label>

                  <label
                    className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      editingTeacher.statusSatminkal === 'non_satminkal'
                        ? 'bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-200 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="editSatminkalType"
                      value="non_satminkal"
                      checked={editingTeacher.statusSatminkal === 'non_satminkal'}
                      onChange={() => setEditingTeacher({ ...editingTeacher, statusSatminkal: 'non_satminkal' })}
                      className="sr-only"
                    />
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>Non Satminkal</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mata Pelajaran yang Diampu
                </label>
                <div className="space-y-1.5 max-h-52 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-300">
                  {subjects.map((subj) => {
                    const teacherSubjs = editingTeacher.subjectIds || [];
                    const isSelected = teacherSubjs.includes(subj.id);
                    return (
                      <label
                        key={subj.id}
                        className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer border transition-all ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-400 text-indigo-900 font-bold shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEditingTeacher({
                                  ...editingTeacher,
                                  subjectIds: [...teacherSubjs, subj.id],
                                });
                              } else {
                                setEditingTeacher({
                                  ...editingTeacher,
                                  subjectIds: teacherSubjs.filter((id) => id !== subj.id),
                                });
                              }
                            }}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                          />
                          <span>{subj.name}</span>
                        </div>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                          {subj.code}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Subject Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                <span>Edit Mata Pelajaran</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Mata Pelajaran</label>
                <input
                  type="text"
                  value={editingSubject.name}
                  onChange={(e) => setEditingSubject({ ...editingSubject, name: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Jam per Minggu (JP)</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={editingSubject.hoursPerWeek || 4}
                  onChange={(e) => setEditingSubject({ ...editingSubject, hoursPerWeek: parseInt(e.target.value) || 1 })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Warna Badge Tampilan</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {COLOR_PRESETS.map((colorClass) => (
                    <button
                      key={colorClass}
                      type="button"
                      onClick={() => setEditingSubject({ ...editingSubject, color: colorClass })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${colorClass} ${
                        editingSubject.color === colorClass ? 'scale-110 border-indigo-600 ring-2 ring-indigo-300' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Class Modal */}
      {editingClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                <span>Edit Data Kelas</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingClass(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditClass} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tingkat Kelas</label>
                <select
                  value={editingClass.grade}
                  onChange={(e) => setEditingClass({ ...editingClass, grade: e.target.value as GradeLevel })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="7">Kelas 7 (Tingkat VII)</option>
                  <option value="8">Kelas 8 (Tingkat VIII)</option>
                  <option value="9">Kelas 9 (Tingkat IX)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kelas</label>
                <input
                  type="text"
                  value={editingClass.name}
                  onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value.toUpperCase() })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 uppercase"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingClass(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus Data</h3>
                <p className="text-xs text-slate-500">Tindakan ini akan menghapus data terpilih</p>
              </div>
            </div>

            <p className="text-sm text-slate-700">
              Apakah Anda yakin ingin menghapus <strong className="text-slate-900">{deleteModal.title}</strong>?
            </p>

            {deleteModal.description && (
              <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{deleteModal.description}</span>
              </p>
            )}

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center space-x-3 animate-in slide-in-from-bottom-5">
          <Check className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

    </div>
  );
};
