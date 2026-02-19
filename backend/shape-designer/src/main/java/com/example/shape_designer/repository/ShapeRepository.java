package com.example.shape_designer.repository;

import com.example.shape_designer.entity.Shape;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShapeRepository extends JpaRepository<Shape, Long> {
}
