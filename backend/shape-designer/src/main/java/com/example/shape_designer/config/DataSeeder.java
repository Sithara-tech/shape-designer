package com.example.shape_designer.config;

import com.example.shape_designer.entity.Shape;
import com.example.shape_designer.repository.ShapeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ShapeRepository shapeRepository;

    @Override
    public void run(String... args) {
        if (shapeRepository.count() > 0)
            return;

        Shape rectangle = Shape.builder()
                .name("Default Rectangle")
                .type("RECTANGLE")
                .dimensionData("{\"width\":100,\"height\":100}")
                .build();

        Shape circle = Shape.builder()
                .name("Default Circle")
                .type("CIRCLE")
                .dimensionData("{\"radius\":50}")
                .build();

        Shape triangle = Shape.builder()
                .name("Default Triangle")
                .type("TRIANGLE")
                .dimensionData("{\"base\":100,\"height\":80}")
                .build();

        shapeRepository.save(rectangle);
        shapeRepository.save(circle);
        shapeRepository.save(triangle);

        System.out.println("Seeded default shapes (rectangle, circle, triangle)");
    }
}
