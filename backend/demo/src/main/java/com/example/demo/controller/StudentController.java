package com.example.demo.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.StudentRegisterRequest;
import com.example.demo.dto.StudentUpdateRequest;
import com.example.demo.service.StudentService;

@RestController
@RequestMapping("/api/students")
public class StudentController {

  private final StudentService studentService;

  public StudentController(StudentService studentService) {
    this.studentService = studentService;
  }

  @GetMapping
  public ResponseEntity<Map<String, Object>> findAll() {
    return studentService.findAll();
  }

  @PostMapping("/register")
  public ResponseEntity<Map<String, Object>> register(@RequestBody StudentRegisterRequest request) {
    return studentService.register(request);
  }

  @PatchMapping("/{id}")
  public ResponseEntity<Map<String, Object>> update(@PathVariable Integer id, @RequestBody StudentUpdateRequest request) {
    return studentService.update(id, request);
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Map<String, Object>> delete(@PathVariable Integer id) {
    return studentService.delete(id);
  }
}
