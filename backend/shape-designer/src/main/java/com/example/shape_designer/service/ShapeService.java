package com.example.shape_designer.service;

import com.example.shape_designer.dto.ShapeRequest;
import com.example.shape_designer.dto.ShapeResponse;
import com.example.shape_designer.entity.Shape;
import com.example.shape_designer.repository.ShapeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ShapeService {

    private final ShapeRepository shapeRepository;

    public ShapeResponse create(ShapeRequest request) {
        Shape shape = Shape.builder()
                .name(request.getName())
                .type(request.getType())
                .dimensionData(request.getDimensionData())
                .build();

        Shape saved = shapeRepository.save(shape);
        return toResponse(saved);
    }

    public List<ShapeResponse> getAll() {
        return shapeRepository.findAll().stream().map(this::toResponse).toList();
    }

    public ShapeResponse getById(Long id) {
        Shape shape = shapeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shape not found: " + id));
        return toResponse(shape);
    }

    public ShapeResponse update(Long id, ShapeRequest request) {
        Shape shape = shapeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shape not found: " + id));

        shape.setName(request.getName());
        shape.setType(request.getType());
        shape.setDimensionData(request.getDimensionData());

        Shape updated = shapeRepository.save(shape);
        return toResponse(updated);
    }

    public void delete(Long id) {
        if (!shapeRepository.existsById(id)) {
            throw new RuntimeException("Shape not found: " + id);
        }
        shapeRepository.deleteById(id);
    }

    private ShapeResponse toResponse(Shape shape) {
        return ShapeResponse.builder()
                .id(shape.getId())
                .name(shape.getName())
                .type(shape.getType())
                .dimensionData(shape.getDimensionData())
                .createdAt(shape.getCreatedAt())
                .build();
    }
}
