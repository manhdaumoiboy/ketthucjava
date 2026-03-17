package com.example.demo.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDate;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.example.demo.dto.CourseRequest;
import com.example.demo.entity.Course;
import com.example.demo.repository.CourseRepository;

@Service
public class CourseService {

  private final CourseRepository courseRepository;

  public CourseService(CourseRepository courseRepository) {
    this.courseRepository = courseRepository;
  }

  public ResponseEntity<Map<String, Object>> findAll() {
    List<Course> courses = courseRepository.findAllByOrderByIdDesc();
    return ok("Lay danh sach khoa hoc thanh cong", courses);
  }

  public ResponseEntity<Map<String, Object>> searchByName(String name) {
    String keyword = name == null ? "" : name.trim();
    List<Course> courses = keyword.isEmpty()
        ? courseRepository.findAllByOrderByIdDesc()
        : courseRepository.findByNameContainingIgnoreCaseOrderByIdDesc(keyword);

    return ok("Tim kiem khoa hoc thanh cong", courses);
  }

  public ResponseEntity<Map<String, Object>> create(CourseRequest request) {
    String error = validateForCreate(request);
    if (error != null) {
      return error(HttpStatus.BAD_REQUEST, error);
    }

    Course course = new Course();
    course.setName(request.getName().trim());
    course.setDuration(request.getDuration());
    course.setInstructor(request.getInstructor().trim());
    course.setCreateAt(LocalDate.now());

    Course saved = courseRepository.save(course);
    return created("Tao khoa hoc thanh cong", saved);
  }

  public ResponseEntity<Map<String, Object>> update(Integer id, CourseRequest request) {
    Optional<Course> optionalCourse = courseRepository.findById(id);
    if (optionalCourse.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay khoa hoc");
    }

    if (request == null) {
      return error(HttpStatus.BAD_REQUEST, "Du lieu cap nhat khong hop le");
    }

    Course course = optionalCourse.get();
    boolean hasChange = false;

    if (request.getName() != null) {
      String name = request.getName().trim();
      if (name.isEmpty()) {
        return error(HttpStatus.BAD_REQUEST, "Ten khoa hoc khong duoc de trong");
      }
      course.setName(name);
      hasChange = true;
    }

    if (request.getDuration() != null) {
      if (request.getDuration() <= 0) {
        return error(HttpStatus.BAD_REQUEST, "Thoi luong phai la so nguyen duong");
      }
      course.setDuration(request.getDuration());
      hasChange = true;
    }

    if (request.getInstructor() != null) {
      String instructor = request.getInstructor().trim();
      if (instructor.isEmpty()) {
        return error(HttpStatus.BAD_REQUEST, "Giang vien khong duoc de trong");
      }
      course.setInstructor(instructor);
      hasChange = true;
    }

    if (!hasChange) {
      return error(HttpStatus.BAD_REQUEST, "Khong co du lieu cap nhat");
    }

    Course saved = courseRepository.save(course);
    return ok("Cap nhat khoa hoc thanh cong", saved);
  }

  public ResponseEntity<Map<String, Object>> delete(Integer id) {
    Optional<Course> optionalCourse = courseRepository.findById(id);
    if (optionalCourse.isEmpty()) {
      return error(HttpStatus.NOT_FOUND, "Khong tim thay khoa hoc");
    }

    courseRepository.delete(optionalCourse.get());
    return ok("Xoa khoa hoc thanh cong", null);
  }

  private String validateForCreate(CourseRequest request) {
    if (request == null) {
      return "Du lieu tao khoa hoc khong hop le";
    }

    if (request.getName() == null || request.getName().trim().isEmpty()) {
      return "Ten khoa hoc khong duoc de trong";
    }

    if (request.getDuration() == null || request.getDuration() <= 0) {
      return "Thoi luong phai la so nguyen duong";
    }

    if (request.getInstructor() == null || request.getInstructor().trim().isEmpty()) {
      return "Giang vien khong duoc de trong";
    }

    return null;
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
