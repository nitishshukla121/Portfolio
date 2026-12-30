# Use ARM64-optimized JDK for Oracle Ampere
FROM eclipse-temurin:17-jre-jammy

WORKDIR /app

# Copy built jar
COPY target/*.jar app.jar

# Create non-root user for security
RUN groupadd -r appuser && useradd -r -g appuser appuser
RUN chown appuser:appuser app.jar
USER appuser

EXPOSE 8080

# JVM optimizations for Oracle Free Tier (ARM, 1GB RAM)
ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-XX:MaxRAMPercentage=75.0", \
  "-XX:+UseZGC", \
  "-XX:+ZGenerational", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]