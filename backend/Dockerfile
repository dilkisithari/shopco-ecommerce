FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .

COPY src src
RUN mvn -B -q package

FROM eclipse-temurin:17-jre
COPY --from=build /app/target/shop-api-1.0.0.jar /app.jar
USER 1000
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
