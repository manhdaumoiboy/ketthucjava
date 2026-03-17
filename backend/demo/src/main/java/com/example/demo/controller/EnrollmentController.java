package com.example.demo.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.EnrollmentCancelRequest;
import com.example.demo.dto.EnrollmentRegisterRequest;
import com.example.demo.service.EnrollmentService;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

  private final EnrollmentService enrollmentService;

  public EnrollmentController(EnrollmentService enrollmentService) {
    this.enrollmentService = enrollmentService;
  }

  @GetMapping("/course/{courseId}/students")
  public ResponseEntity<Map<String, Object>> getStudentsByCourse(@PathVariable Integer courseId) {
    return enrollmentService.getStudentsByCourse(courseId);
  }

  @PostMapping("/register")
  public ResponseEntity<Map<String, Object>> register(@RequestBody EnrollmentRegisterRequest request) {
    return enrollmentService.register(request);
  }

  @PatchMapping("/cancel")
  public ResponseEntity<Map<String, Object>> cancel(@RequestBody EnrollmentCancelRequest request) {
    return enrollmentService.cancel(request);
  }

  @GetMapping("/student/{studentId}/courses")
  public ResponseEntity<Map<String, Object>> getCoursesByStudent(@PathVariable Integer studentId) {
    return enrollmentService.getCoursesByStudent(studentId);
  }
}
