import React, { useEffect, useMemo, useState } from 'react';
import { Info, Plus, Trash2 } from 'lucide-react';

interface CourseItem {
  id: number;
  name: string;
}

interface StudentItem {
  id: number;
  name: string;
  email: string;
}

interface EnrollmentItem {
  id: number;
  student_id: number;
  course_id: number;
  registered_at: string;
  status: 'WAITING' | 'DENIED' | 'CANCEL' | 'CONFIRM';
  student?: {
    id: number;
    name: string;
    email?: string;
  };
}

interface StudentCourseEnrollment {
  id: number;
  status: string;
  registered_at: string;
  course?: {
    id: number;
    name: string;
  };
}

export default function Registrations() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [registrations, setRegistrations] = useState<EnrollmentItem[]>([]);

  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [studentCourses, setStudentCourses] = useState<StudentCourseEnrollment[]>([]);
  const [studentCourseTitle, setStudentCourseTitle] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRM':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'WAITING':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'DENIED':
      case 'CANCEL':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const filteredRegistrations = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) {
      return registrations;
    }

    return registrations.filter((registration) => {
      const studentName = registration.student?.name?.toLowerCase() ?? '';
      const studentIdText = String(registration.student?.id ?? registration.student_id);
      return studentName.includes(keyword) || studentIdText.includes(keyword);
    });
  }, [registrations, searchKeyword]);

  const fetchInitialData = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const [courseResponse, studentResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/courses`),
        fetch(`${apiBaseUrl}/students`),
      ]);

      const coursePayload = await courseResponse.json();
      const studentPayload = await studentResponse.json();

      if (!courseResponse.ok) {
        setErrorMessage(coursePayload.message ?? 'Khong the tai danh sach khoa hoc');
        return;
      }

      if (!studentResponse.ok) {
        setErrorMessage(studentPayload.message ?? 'Khong the tai danh sach hoc vien');
        return;
      }

      const nextCourses: CourseItem[] = coursePayload.data ?? [];
      const nextStudents: StudentItem[] = studentPayload.data ?? [];

      setCourses(nextCourses);
      setStudents(nextStudents);

      if (nextCourses.length > 0) {
        const initialCourseId = nextCourses[0].id;
        setSelectedCourseId(initialCourseId);
        await fetchRegistrationsByCourse(initialCourseId);
      } else {
        setRegistrations([]);
      }

      if (nextStudents.length > 0) {
        setSelectedStudentId(nextStudents[0].id);
      }
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchInitialData();
  }, []);

  const fetchRegistrationsByCourse = async (courseId: number) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/enrollments/course/${courseId}/students`);
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the tai danh sach dang ky');
        return;
      }

      setRegistrations(payload.data ?? []);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterByCourse = async () => {
    if (!selectedCourseId) {
      setErrorMessage('Vui long chon khoa hoc');
      return;
    }

    setSuccessMessage('');
    await fetchRegistrationsByCourse(selectedCourseId);
  };

  const handleRegisterEnrollment = async () => {
    if (!selectedCourseId || !selectedStudentId) {
      setErrorMessage('Vui long chon hoc vien va khoa hoc');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/enrollments/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: selectedStudentId,
          courseId: selectedCourseId,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the dang ky khoa hoc');
        return;
      }

      setSuccessMessage('Dang ky khoa hoc thanh cong');
      await fetchRegistrationsByCourse(selectedCourseId);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEnrollment = async (enrollmentId: number) => {
    const isConfirmed = window.confirm('Ban co chac chan muon huy dang ky nay?');
    if (!isConfirmed) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/enrollments/cancel`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enrollmentId,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the huy dang ky');
        return;
      }

      setSuccessMessage('Huy dang ky thanh cong');
      if (selectedCourseId) {
        await fetchRegistrationsByCourse(selectedCourseId);
      }
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    }
  };

  const handleViewStudentCourses = async (studentId: number, studentName: string) => {
    setErrorMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/enrollments/student/${studentId}/courses`);
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Khong the tai khoa hoc cua hoc vien');
        return;
      }

      setStudentCourseTitle(`Khoa hoc cua hoc vien: ${studentName}`);
      setStudentCourses(payload.data ?? []);
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    }
  };

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-full">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Course Registration Management</h1>
      </div>

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-sm">
          {successMessage}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium text-slate-700">Chon hoc vien de dang ky</label>
              <div className="flex space-x-3">
                <div className="relative flex-1">
                  <select
                    value={selectedStudentId ?? ''}
                    onChange={(event) => setSelectedStudentId(Number(event.target.value))}
                    className="block w-full pl-3 pr-10 py-2 text-base border border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-lg bg-white appearance-none"
                  >
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.name} (ID: {student.id})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleRegisterEnrollment}
                  disabled={isSubmitting || !selectedStudentId || !selectedCourseId}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Dang ky
                </button>
              </div>
            </div>

            <label className="text-sm font-medium text-slate-700">Chọn một khóa học</label>
            <div className="flex space-x-4">
              <div className="relative flex-1 max-w-md">
                <select
                  value={selectedCourseId ?? ''}
                  onChange={(event) => setSelectedCourseId(Number(event.target.value))}
                  className="block w-full pl-3 pr-10 py-2 text-base border border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-lg bg-white appearance-none"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name} (ID: {course.id})
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <button
                onClick={handleFilterByCourse}
                className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                Filter
              </button>
            </div>

            <div className="mt-3">
              <input
                type="text"
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                placeholder="Tim nhanh theo ten hoac ID hoc vien..."
                className="block w-full pl-3 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Registration Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {!isLoading && filteredRegistrations.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                    Khong co du lieu dang ky
                  </td>
                </tr>
              )}

              {filteredRegistrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{reg.id}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    {reg.student?.name ?? `Student ID ${reg.student_id}`}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(reg.registered_at).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(reg.status)}`}>
                      {reg.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2 text-slate-500">
                      <button
                        onClick={() =>
                          handleViewStudentCourses(
                            reg.student?.id ?? reg.student_id,
                            reg.student?.name ?? `Student ${reg.student_id}`,
                          )
                        }
                        className="flex items-center hover:text-blue-600 transition-colors"
                      >
                        <span>View Details</span>
                        <Info className="w-4 h-4 ml-1" />
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={() => handleCancelEnrollment(reg.id)}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        <span>Cancel</span>
                      </button>
                    </div>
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
              : `Tong ${filteredRegistrations.length} dang ky`}
          </div>
        </div>
      </div>

      {studentCourses.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-base font-semibold text-slate-800">{studentCourseTitle}</h2>
          </div>
          <div className="p-6">
            <ul className="space-y-3 text-sm text-slate-700">
              {studentCourses.map((item) => (
                <li key={item.id} className="flex justify-between border border-slate-200 rounded-lg px-4 py-3">
                  <span>{item.course?.name ?? `Course ID ${item.id}`}</span>
                  <span className="font-medium text-slate-900">{item.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
