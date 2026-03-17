package com.example.demo.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Enrollment;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {
  List<Enrollment> findByCourseIdOrderByIdDesc(Integer courseId);

  List<Enrollment> findByStudentIdOrderByIdDesc(Integer studentId);

  Optional<Enrollment> findByStudentIdAndCourseIdAndStatusIn(Integer studentId, Integer courseId, Collection<String> statuses);
}
