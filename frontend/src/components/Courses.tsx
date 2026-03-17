import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

interface CourseItem {
  id: number;
  name: string;
  duration: number;
  instructor: string;
  create_at: string;
}

interface CourseFormState {
  name: string;
  duration: string;
  instructor: string;
}

export default function Courses() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [searchName, setSearchName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CourseFormState>({
    name: '',
    duration: '',
    instructor: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = useMemo(() => editingCourseId !== null, [editingCourseId]);

  const fetchCourses = async (keyword?: string) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const trimmedKeyword = keyword?.trim() ?? '';
      const url = trimmedKeyword
        ? `${apiBaseUrl}/courses/search?name=${encodeURIComponent(trimmedKeyword)}`
        : `${apiBaseUrl}/courses`;

      const response = await fetch(url);
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the tai danh sach khoa hoc');
        return;
      }

      setCourses(payload.data ?? []);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchCourses();
  }, []);

  const resetForm = () => {
    setEditingCourseId(null);
    setFormData({
      name: '',
      duration: '',
      instructor: '',
    });
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (course: CourseItem) => {
    setEditingCourseId(course.id);
    setFormData({
      name: course.name,
      duration: String(course.duration),
      instructor: course.instructor,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const handleSubmitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const durationValue = Number(formData.duration);
    if (!Number.isInteger(durationValue) || durationValue <= 0) {
      setErrorMessage('Thoi luong phai la so nguyen duong');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const endpoint = isEditing
        ? `${apiBaseUrl}/courses/${editingCourseId}`
        : `${apiBaseUrl}/courses`;

      const response = await fetch(endpoint, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          duration: durationValue,
          instructor: formData.instructor.trim(),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the luu khoa hoc');
        return;
      }

      closeForm();
      await fetchCourses(searchName);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    const isConfirmed = window.confirm('Ban co chac chan muon xoa khoa hoc nay?');
    if (!isConfirmed) {
      return;
    }

    setErrorMessage('');
    try {
      const response = await fetch(`${apiBaseUrl}/courses/${courseId}`, {
        method: 'DELETE',
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the xoa khoa hoc');
        return;
      }

      await fetchCourses(searchName);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    }
  };

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await fetchCourses(searchName);
  };

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-full">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý khóa học</h1>
        <button
          onClick={openCreateForm}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm khóa học
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            {isEditing ? 'Cap nhat khoa hoc' : 'Them khoa hoc moi'}
          </h2>

          <form className="grid grid-cols-1 md:grid-cols-3 gap-4" onSubmit={handleSubmitForm}>
            <input
              type="text"
              value={formData.name}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, name: event.target.value }))
              }
              placeholder="Ten khoa hoc"
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="number"
              min={1}
              value={formData.duration}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, duration: event.target.value }))
              }
              placeholder="Thoi luong (gio)"
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              value={formData.instructor}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, instructor: event.target.value }))
              }
              placeholder="Giang vien"
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            <div className="md:col-span-3 flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {isSubmitting ? 'Dang xu ly...' : isEditing ? 'Luu thay doi' : 'Tao khoa hoc'}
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
          <form className="relative w-72" onSubmit={handleSearch}>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchName}
              onChange={(event) => setSearchName(event.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Tìm kiếm khóa học..."
            />
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">ID khóa học</th>
                <th className="px-6 py-4">Tên khóa học</th>
                <th className="px-6 py-4">Thời lượng</th>
                <th className="px-6 py-4">Giảng viên</th>
                <th className="px-6 py-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {!isLoading && courses.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                    Khong co khoa hoc nao
                  </td>
                </tr>
              )}

              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">KH{String(course.id).padStart(3, '0')}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{course.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{course.duration} gio</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{course.instructor}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEditForm(course)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="text-sm text-slate-500">
            {isLoading
              ? 'Dang tai du lieu...'
              : `Tong ${courses.length} khoa hoc`}
          </div>
          <div className="flex space-x-1">
            <button className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-white hover:text-slate-600 transition-colors disabled:opacity-50">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="px-3 py-1 border border-blue-600 bg-blue-600 text-white rounded-lg text-sm font-medium">1</button>
            <button className="px-3 py-1 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors">2</button>
            <button className="px-3 py-1 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors">3</button>
            <button className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-white transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
