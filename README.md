# Nitish Shukla — Portfolio

> Java Backend Developer • Spring Boot & Microservices • Cloud Native

A modern, Framer-inspired portfolio website built with **Spring Boot 3.4**, **Thymeleaf**, and **vanilla CSS/JS**. Features dark theme, custom magnetic cursor, particle backgrounds, scroll animations, project filtering, and modal details — all without any frontend framework.

![Java](https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?logo=springboot&logoColor=white)
![Thymeleaf](https://img.shields.io/badge/Thymeleaf-3.1-005F0F?logo=thymeleaf&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ARM64-2496ED?logo=docker&logoColor=white)
![Deploy](https://img.shields.io/badge/Deploy-Oracle%20Cloud-F80000?logo=oracle&logoColor=white)

---

## ✨ Features

| Category | Highlights |
|----------|------------|
| **Design** | Dark theme, CSS custom properties, fluid typography, reduced-motion support |
| **Interactions** | Custom magnetic cursor, hover/click states, magnetic buttons, floating cards |
| **Animations** | Canvas particle network (hero), animated waves (contact), stagger reveals, split-text |
| **Projects** | Filterable tabs (All/Backend/DevOps/AI/Fullstack), detail modal with focus trap |
| **Performance** | Gzip/Brotli, 1-year asset caching, ARM64 Docker, ZGC, container-aware JVM |
| **Accessibility** | Semantic HTML, ARIA labels, focus-visible, keyboard navigation, WCAG AA contrast |
| **SEO** | JSON-LD Person schema, Open Graph, meta tags, semantic structure |

---

## 🚀 Quick Start

### Prerequisites
- Java 21+ (or 17+)
- Maven 3.9+ (or use wrapper)

### Local Development
```bash
# Clone
git clone https://github.com/nitishshukla121/portfolio.git
cd portfolio

# Build & run
./mvnw clean package -DskipTests
java -jar target/portfolio-0.0.1-SNAPSHOT.jar

# Open http://localhost:8080
```

### Docker
```bash
# Build (ARM64 for Oracle Ampere)
docker build --platform linux/arm64 -t portfolio .

# Run
docker run -d -p 8080:8080 --name portfolio --restart unless-stopped portfolio
```

---

## 📁 Project Structure

```
src/
├── main/
│   ├── java/com/example/Spring/Thymeleaf/
│   │   ├── Controller/Home.java          # Single controller
│   │   ├── model/                        # Records: Profile, Project, TimelineEntry
│   │   ├── service/PortfolioService.java # Hardcoded data (easy to externalize)
│   │   └── ThymeleafPracticeApplication.java
│   ├── resources/
│   │   ├── templates/index.html          # Main template (588 lines)
│   │   ├── static/assets/
│   │   │   ├── css/main.css              # 1999 lines - design system + components
│   │   │   ├── js/main.js                # 995 lines - all interactions
│   │   │   └── images/                   # Profile, project screenshots
│   │   └── application.properties
│   └── test/
└── Dockerfile                            # ARM64, ZGC, non-root user
.github/workflows/ci-cd.yml               # Build → GHCR → Oracle deploy
```

---

## 🛠️ Customization

### Update Content
Edit `PortfolioService.java` — all data is in Java records:
```java
// Profile, Projects, Experience, Education, Skills
public Profile getProfile() { return new Profile(...); }
public List<Project> getProjects() { return List.of(...); }
```

### Externalize Data (Future)
Replace hardcoded lists with JSON/YAML files or headless CMS (Notion, Contentful, Sanity).

### Styling
Modify CSS custom properties in `main.css`:
```css
:root {
  --color-accent: #00d4aa;      /* Primary teal */
  --color-purple: #a855f7;      /* Secondary purple */
  --font-display: 'Satoshi';    /* Headings */
  --font-body: 'Space Grotesk'; /* Body text */
}
```

---

## 🐳 Deployment (Oracle Free Tier)

### Architecture
```
GitHub Push → Actions (ARM64 build) → GHCR → Oracle VM (ARM) → Docker → Port 8080
                              ↳ Cloudflare (SSL, Cache, DDoS)
```

### Required Secrets (GitHub → Settings → Secrets)
| Secret | Description |
|--------|-------------|
| `ORACLE_HOST` | VM public IP |
| `ORACLE_USER` | SSH user (usually `ubuntu`) |
| `ORACLE_SSH_KEY` | Private SSH key (base64 or raw) |
| `GHCR_TOKEN` | `GITHUB_TOKEN` works, or PAT with `packages:read` |

### ARM64 Build (Critical for Oracle Ampere)
The workflow uses `--platform linux/arm64` and the Dockerfile uses `eclipse-temurin:17-jre-jammy`.

### JVM Tuning for 1GB RAM
```dockerfile
ENTRYPOINT ["java",
  "-XX:+UseContainerSupport",
  "-XX:MaxRAMPercentage=75.0",
  "-XX:+UseZGC",
  "-XX:+ZGenerational",
  "-Djava.security.egd=file:/dev/./urandom",
  "-jar", "app.jar"]
```

---

## 🔧 GitHub Actions Workflow

```yaml
# .github/workflows/ci-cd.yml
# - Build & test on push/PR
# - Multi-platform Docker (ARM64 + AMD64)
# - Push to GHCR with semantic tags
# - Deploy to Oracle via SSH
# - Health check verification
```

---

## 📜 License

MIT License — feel free to use as a template for your own portfolio.

---

## 🤝 Connect

[![GitHub](https://img.shields.io/badge/GitHub-nitishshukla121-181717?logo=github)](https://github.com/nitishshukla121)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-nitish--shukla-0A66C2?logo=linkedin)](https://www.linkedin.com/in/nitish-shukla-ba208b271)
[![Email](https://img.shields.io/badge/Email-nitish121shukla@gmail.com-EA4335?logo=gmail)](mailto:nitish121shukla@gmail.com)