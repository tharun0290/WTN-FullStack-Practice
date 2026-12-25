FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN printf '%s\n' '<settings><mirrors><mirror><id>google-central</id><mirrorOf>central</mirrorOf><url>https://maven-central.storage-download.googleapis.com/maven2/</url></mirror></mirrors></settings>' > /tmp/settings.xml \
    && mvn -s /tmp/settings.xml -B -ntp -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/tibista.jar app.jar
USER 10001
ENV SERVER_ADDRESS=0.0.0.0 SPRING_PROFILES_ACTIVE=demo
ENTRYPOINT ["java","-Xmx240m","-XX:ActiveProcessorCount=2","-XX:TieredStopAtLevel=1","-jar","app.jar"]
