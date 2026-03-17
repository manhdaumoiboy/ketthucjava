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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.CourseRequest;
import com.example.demo.service.CourseService;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

  private final CourseService courseService;

  public CourseController(CourseService courseService) {
    this.courseService = courseService;
  }

  @GetMapping
  public ResponseEntity<Map<String, Object>> findAll() {
    return courseService.findAll();
  }

  @GetMapping("/search")
  public ResponseEntity<Map<String, Object>> search(@RequestParam(name = "name", required = false) String name) {
    return courseService.searchByName(name);
  }

  @PostMapping
  public ResponseEntity<Map<String, Object>> create(@RequestBody CourseRequest request) {
    return courseService.create(request);
  }

  @PatchMapping("/{id}")
  public ResponseEntity<Map<String, Object>> update(@PathVariable Integer id, @RequestBody CourseRequest request) {
    return courseService.update(id, request);
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Map<String, Object>> delete(@PathVariable Integer id) {
    return courseService.delete(id);
  }
}
