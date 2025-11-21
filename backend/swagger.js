const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Cont API",
      version: "1.0.0",
      description: "API documentation for Cont module"
    },
    servers: [
      {
        url: "http://localhost:5081",
        description: "Local server"
      }
    ]
  },
  apis: ["./routes/*.js"],
};

const specs = swaggerJsDoc(options);

module.exports = { swaggerUi, specs };
