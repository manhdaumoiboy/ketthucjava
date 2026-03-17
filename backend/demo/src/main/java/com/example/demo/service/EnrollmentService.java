package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.example.demo.dto.EnrollmentCancelRequest;
import com.example.demo.dto.EnrollmentRegisterRequest;
import com.example.demo.entity.Course;
import com.example.demo.entity.Enrollment;
import com.example.demo.entity.Student;
import com.example.demo.repository.CourseRepository;
import com.example.demo.repository.EnrollmentRepository;
import com.example.demo.repository.StudentRepository;

@Service
public class EnrollmentService {

  private static final String STATUS_WAITING = "WAITING";
  private static final String STATUS_CONFIRM = "CONFIRM";
  private static final String STATUS_CANCEL = "CANCEL";
  private static final String STATUS_CANCER = "CANCER";

  private final EnrollmentRepository enrollmentRepository;
  private final StudentRepository studentRepository;
  private final CourseRepository courseRepository;

  public EnrollmentService(
      EnrollmentRepository enrollmentRepository,
      StudentRepository studentRepository,
      CourseRepository courseRepository) {
    this.enrollmentRepository = enrollmentRepository;
    this.studentRepository = studentRepository;
    this.courseRepository = courseRepository;
  }

  public ResponseEntity<Map<String, Object>> register(EnrollmentRegisterRequest request) {
    if (request == null || request.getStudentId() == null || request.getCourseId() == null) {
      return error(HttpStatus.BAD_REQUEST, "Du lieu dang ky khong hop le");
    }

    Optional<Student> studentOpt = studentRepository.findById(request.getStudentId());
    if (studentOpt.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay hoc vien");
    }

    Optional<Course> courseOpt = courseRepository.findById(request.getCourseId());
    if (courseOpt.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay khoa hoc");
    }

    Optional<Enrollment> existed = enrollmentRepository.findByStudentIdAndCourseIdAndStatusIn(
        request.getStudentId(),
        request.getCourseId(),
        List.of(STATUS_WAITING, STATUS_CONFIRM));

    if (existed.isPresent()) {
      return error(HttpStatus.CONFLICT, "Hoc vien da dang ky khoa hoc nay");
    }

    Enrollment enrollment = new Enrollment();
    enrollment.setStudentId(request.getStudentId());
    enrollment.setCourseId(request.getCourseId());
    enrollment.setRegisteredAt(LocalDateTime.now());
    enrollment.setStatus(STATUS_WAITING);

    Enrollment saved = enrollmentRepository.save(enrollment);
    return created("Dang ky khoa hoc thanh cong", toEnrollmentWithStudent(saved, studentOpt.get()));
  }

  public ResponseEntity<Map<String, Object>> cancel(EnrollmentCancelRequest request) {
    if (request == null || request.getEnrollmentId() == null) {
      return error(HttpStatus.BAD_REQUEST, "Du lieu huy dang ky khong hop le");
    }

    Optional<Enrollment> enrollmentOpt = enrollmentRepository.findById(request.getEnrollmentId());
    if (enrollmentOpt.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay dang ky");
    }

    Enrollment enrollment = enrollmentOpt.get();

    // Some older schemas mistakenly use enum value CANCER instead of CANCEL.
    try {
      enrollment.setStatus(STATUS_CANCEL);
      enrollment = enrollmentRepository.save(enrollment);
    } catch (DataIntegrityViolationException ex) {
      enrollment.setStatus(STATUS_CANCER);
      enrollment = enrollmentRepository.save(enrollment);
    }

    return ok("Huy dang ky thanh cong", toEnrollmentBasic(enrollment));
  }

  public ResponseEntity<Map<String, Object>> getStudentsByCourse(Integer courseId) {
    if (courseId == null) {
      return error(HttpStatus.BAD_REQUEST, "CourseId khong hop le");
    }

    if (courseRepository.findById(courseId).isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay khoa hoc");
    }

    List<Map<String, Object>> data = enrollmentRepository.findByCourseIdOrderByIdDesc(courseId)
        .stream()
        .map(enrollment -> {
          Optional<Student> studentOpt = studentRepository.findById(enrollment.getStudentId());
          return studentOpt
              .map(student -> toEnrollmentWithStudent(enrollment, student))
              .orElseGet(() -> toEnrollmentBasic(enrollment));
        })
        .toList();

    return ok("Lay danh sach hoc vien theo khoa hoc thanh cong", data);
  }

  public ResponseEntity<Map<String, Object>> getCoursesByStudent(Integer studentId) {
    if (studentId == null) {
      return error(HttpStatus.BAD_REQUEST, "StudentId khong hop le");
    }

    if (studentRepository.findById(studentId).isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay hoc vien");
    }

    List<Map<String, Object>> data = enrollmentRepository.findByStudentIdOrderByIdDesc(studentId)
        .stream()
        .map(enrollment -> {
          Map<String, Object> item = toEnrollmentBasic(enrollment);
          courseRepository.findById(enrollment.getCourseId()).ifPresent(course -> {
            Map<String, Object> courseMap = new HashMap<>();
            courseMap.put("id", course.getId());
            courseMap.put("name", course.getName());
            item.put("course", courseMap);
          });
          return item;
        })
        .toList();

    return ok("Lay danh sach khoa hoc cua hoc vien thanh cong", data);
  }

  private Map<String, Object> toEnrollmentBasic(Enrollment enrollment) {
    Map<String, Object> item = new HashMap<>();
    item.put("id", enrollment.getId());
    item.put("student_id", enrollment.getStudentId());
    item.put("course_id", enrollment.getCourseId());
    item.put("registered_at", enrollment.getRegisteredAt());
    item.put("status", normalizeStatus(enrollment.getStatus()));
    return item;
  }

  private Map<String, Object> toEnrollmentWithStudent(Enrollment enrollment, Student student) {
    Map<String, Object> item = toEnrollmentBasic(enrollment);

    Map<String, Object> studentMap = new HashMap<>();
    studentMap.put("id", student.getId());
    studentMap.put("name", student.getName());
    studentMap.put("email", student.getEmail());
    item.put("student", studentMap);

    return item;
  }

  private String normalizeStatus(String status) {
    if (STATUS_CANCER.equalsIgnoreCase(status)) {
      return STATUS_CANCEL;
    }
    return status;
  }

  private ResponseEntity<Map<String, Object>> ok(String message, Object data) {
    return build(HttpStatus.OK, message, data);
  }

  private ResponseEntity<Map<String, Object>> created(String message, Object data) {
    return build(HttpStatus.CREATED, message, data);
  }

  private ResponseEntity<Map<String, Object>> error(HttpStatus status, String message) {
    return build(status, message, null);
  }

  private ResponseEntity<Map<String, Object>> build(HttpStatus status, String message, Object data) {
    Map<String, Object> body = new HashMap<>();
    body.put("message", message);
    if (data != null) {
      body.put("data", data);
    }
    return ResponseEntity.status(status).body(body);
  }
}
