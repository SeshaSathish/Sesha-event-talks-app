# Spring Boot Weather Forecast Client API

A RESTful intermediary microservice built with **Spring Boot 3.x** and **Java 17** that integrates with the external **OpenWeatherMap API**. It exposes simplified endpoints to retrieve filtered and aggregated weather forecast data (feels-like temperature and humidity) for the next 48 hours for any given city ID.

---

## 🚀 Key Features

* **Data Aggregation:** Dynamically extracts the **maximum feels-like temperature** and **maximum humidity** forecast over the next 48 hours.
* **Flexible Credentials Configuration:** Supports passing the OpenWeatherMap API token through:
  1. Internal configuration properties.
  2. URL path parameters.
  3. Custom HTTP request headers (`ACCESS-TOKEN`).
* **OpenAPI 3.0 Documentation:** Interactive Swagger UI documentation page generated automatically.
* **Reactive Logging:** Custom WebClient filters log outgoing request URLs, methods, headers, and statuses for auditing.

---

## 🛠️ Tech Stack

* **Java Version:** 17
* **Framework:** Spring Boot 3.1.5 (Starter Web, Starter Data JPA, WebFlux)
* **Database:** H2 Database Engine (In-Memory)
* **Connection Pool:** HikariCP
* **API Documentation:** Springdoc OpenAPI Starter WebMVC UI (v2.0.2)
* **Testing:** JUnit Jupiter (JUnit 5) & Mockito

---

## 🏁 Getting Started

### Prerequisites
* **Java SDK 17** or higher installed.
* **Apache Maven** installed and configured.
* An active **OpenWeatherMap API Key** (AppID).

### 1. Configuration (API Key)
The application loads the API key from properties. To secure your credentials, you can inject it via the environment variable `OPENWEATHERMAP_API_KEY` (without modifying code).

On Windows (PowerShell):
```powershell
$env:OPENWEATHERMAP_API_KEY="your_actual_openweathermap_api_key"
```

On Linux/macOS:
```bash
export OPENWEATHERMAP_API_KEY="your_actual_openweathermap_api_key"
```

### 2. Build and Run the App
From the root directory of the project, clean build the project and run the Spring Boot app:

```bash
mvn clean install -U
cd spring-boot-weather-forecast-client-api
mvn spring-boot:run
```

Once started, the application runs on **port 8082** with the context path `/weather-forecast`.

---

## 📖 API Documentation & Endpoints

### Swagger UI
Interact with the API directly in your browser:
🔗 **[http://localhost:8082/weather-forecast/swagger-ui/index.html](http://localhost:8082/weather-forecast/swagger-ui/index.html)**

---

### Endpoint Operations

#### 1. POST Weather Forecast By City ID
Queries weather using the pre-configured system API key.
* **URL:** `POST /weather-forecast/forecast/by-city-id`
* **Request Body:**
  ```json
  {
      "cityId": 524901
  }
  ```
* **Sample curl:**
  ```bash
  curl --location 'http://localhost:8082/weather-forecast/forecast/by-city-id' \
  --header 'Content-Type: application/json' \
  --data '{"cityId": 524901}'
  ```

#### 2. GET Weather Forecast By Path Parameters
Queries weather by passing the API key directly in the URL path.
* **URL:** `GET /weather-forecast/forecast/get/{cityId}/{appId}`
* **Sample curl:**
  ```bash
  curl --location 'http://localhost:8082/weather-forecast/forecast/get/524901/your_api_key'
  ```

#### 3. GET Weather Forecast By Request Header
Queries weather by passing the API key in the custom request header.
* **URL:** `GET /weather-forecast/forecast/get/{cityId}`
* **Headers:** `ACCESS-TOKEN: <your_api_key>`
* **Sample curl:**
  ```bash
  curl --location 'http://localhost:8082/weather-forecast/forecast/get/524901' \
  --header 'ACCESS-TOKEN: your_api_key'
  ```

### Sample Response Format (200 OK)
```json
{
    "maxFeelsLike": 283.48,
    "maxHumidity": 96
}
```

---

## 🧪 Testing & Verification

Run the test suite containing controller and service unit tests using Mockito:

```bash
mvn test
```
