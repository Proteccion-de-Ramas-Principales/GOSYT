docker run --rm --network gosyt_default -v "${PWD}:/usr/src" sonarsource/sonar-scanner-cli "-Dsonar.token=sqp_8210891555e48a15eb2162b51c7064c9e4ae9cff" "-Dsonar.host.url=http://sonarqube:9000"
