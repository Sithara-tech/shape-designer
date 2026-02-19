package com.example.shape_designer.controller;

import com.example.shape_designer.dto.ShapeRequest;
import com.example.shape_designer.dto.ShapeResponse;
import com.example.shape_designer.service.ShapeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shapes")
@RequiredArgsConstructor
@CrossOrigin(origins =  {"http://localhost:5173", "http://localhost:5174"})
public class ShapeController {

    private final ShapeService shapeService;

    @PostMapping
    public ShapeResponse create(@RequestBody ShapeRequest request) {
        return shapeService.create(request);
    }

    @GetMapping
    public List<ShapeResponse> getAll() {
        return shapeService.getAll();
    }

    @GetMapping("/{id}")
    public ShapeResponse getById(@PathVariable Long id) {
        return shapeService.getById(id);
    }

    @PutMapping("/{id}")
    public ShapeResponse update(@PathVariable Long id, @RequestBody ShapeRequest request) {
        return shapeService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        shapeService.delete(id);
    }
}
