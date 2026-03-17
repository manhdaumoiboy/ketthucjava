package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Course;

public interface CourseRepository extends JpaRepository<Course, Integer> {
  List<Course> findAllByOrderByIdDesc();

  List<Course> findByNameContainingIgnoreCaseOrderByIdDesc(String name);
}
