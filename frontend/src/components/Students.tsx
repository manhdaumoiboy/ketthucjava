import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Download, ChevronLeft, ChevronRight } from 'lucide-react';

interface StudentItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  dob: string;
  sex: boolean;
  create_at: string;
}

interface StudentFormState {
  name: string;
  dob: string;
  email: string;
  sex: 'male' | 'female';
  phone: string;
  password: string;
}

export default function Students() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

  const [students, setStudents] = useState<StudentItem[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [formData, setFormData] = useState<StudentFormState>({
    name: '',
    dob: '',
    email: '',
    sex: 'male',
    phone: '',
    password: '123456',
  });

  const isEditing = useMemo(() => editingStudentId !== null, [editingStudentId]);

  const filteredStudents = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) {
      return students;
    }

    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(keyword) ||
        student.email.toLowerCase().includes(keyword) ||
        String(student.id).includes(keyword),
    );
  }, [students, searchKeyword]);

  const fetchStudents = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/students`);
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the tai danh sach hoc vien');
        return;
      }

      setStudents(payload.data ?? []);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchStudents();
  }, []);

  const resetForm = () => {
    setEditingStudentId(null);
    setFormData({
      name: '',
      dob: '',
      email: '',
      sex: 'male',
      phone: '',
      password: '123456',
    });
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (student: StudentItem) => {
    setEditingStudentId(student.id);
    setFormData({
      name: student.name,
      dob: student.dob,
      email: student.email,
      sex: student.sex ? 'male' : 'female',
      phone: student.phone ?? '',
      password: '123456',
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const handleSubmitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      if (isEditing && editingStudentId !== null) {
        const response = await fetch(`${apiBaseUrl}/students/${editingStudentId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            sex: formData.sex === 'male',
            phone: formData.phone.trim(),
          }),
        });

        const payload = await response.json();
        if (!response.ok) {
          setErrorMessage(payload.message ?? 'Khong the cap nhat hoc vien');
          return;
        }
      } else {
        const response = await fetch(`${apiBaseUrl}/students/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            dob: formData.dob,
            email: formData.email.trim(),
            sex: formData.sex === 'male',
            phone: formData.phone.trim(),
            password: formData.password,
          }),
        });

        const payload = await response.json();
        if (!response.ok) {
          setErrorMessage(payload.message ?? 'Khong the tao hoc vien');
          return;
        }
      }

      closeForm();
      await fetchStudents();
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (studentId: number) => {
    if (!window.confirm('Ban co chac chan muon xoa hoc vien nay?')) {
      return;
    }

    setErrorMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/students/${studentId}`, {
        method: 'DELETE',
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the xoa hoc vien');
        return;
      }

      await fetchStudents();
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    }
  };

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-full">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Student Management</h1>
        <div className="flex space-x-3">
          <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center shadow-sm transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </button>
          <button
            onClick={openCreateForm}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </button>
        </div>
      </div>

      {isFormOpen && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            {isEditing ? 'Cap nhat hoc vien' : 'Them hoc vien moi'}
          </h2>

          <form className="grid grid-cols-1 md:grid-cols-3 gap-4" onSubmit={handleSubmitForm}>
            <input
              type="text"
              placeholder="Ho ten"
              value={formData.name}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, name: event.target.value }))
              }
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="date"
              value={formData.dob}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, dob: event.target.value }))
              }
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required={!isEditing}
              disabled={isEditing}
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, email: event.target.value }))
              }
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required={!isEditing}
              disabled={isEditing}
            />

            <select
              value={formData.sex}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  sex: event.target.value as 'male' | 'female',
                }))
              }
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="male">Nam</option>
              <option value="female">Nu</option>
            </select>

            <input
              type="text"
              placeholder="So dien thoai"
              value={formData.phone}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, phone: event.target.value }))
              }
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {!isEditing && (
              <input
                type="password"
                placeholder="Mat khau"
                value={formData.password}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, password: event.target.value }))
                }
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            )}

            <div className="md:col-span-3 flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {isSubmitting ? 'Dang xu ly...' : isEditing ? 'Luu thay doi' : 'Tao hoc vien'}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium"
              >
                Huy
              </button>
            </div>
          </form>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {errorMessage}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
          <div className="relative w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Search by name or ID"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">ID học viên</th>
                <th className="px-6 py-4">Họ tên</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Số điện thoại</th>
                <th className="px-6 py-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {!isLoading && filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                    Khong co hoc vien nao
                  </td>
                </tr>
              )}

              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">SV{String(student.id).padStart(4, '0')}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{student.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{student.email}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{student.phone || '-'}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEditForm(student)}
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
