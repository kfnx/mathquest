import { OpenAPIV3 } from "openapi-types";

export const openApiSpec: OpenAPIV3.Document = {
  openapi: "3.0.0",
  info: {
    title: "MathQuest API",
    description: "API for the MathQuest learning platform",
    version: "1.0.0",
    contact: {
      name: "MathQuest Team",
      email: "support@mathquest.com",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development server",
    },
  ],
  paths: {
    "/api/lessons": {
      get: {
        summary: "Get all lessons",
        description: "Retrieve all available lessons with user progress",
        tags: ["Lessons"],
        responses: {
          "200": {
            description: "List of lessons with progress",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/LessonWithProgress",
                  },
                },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
        },
      },
    },
    "/api/lessons/{id}": {
      get: {
        summary: "Get lesson by ID",
        description: "Retrieve a specific lesson with its problems and options",
        tags: ["Lessons"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Lesson ID",
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "Lesson details with problems",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/LessonWithProblems",
                },
              },
            },
          },
          "400": {
            description: "Invalid lesson ID",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
          "404": {
            description: "Lesson not found",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
        },
      },
    },
    "/api/lessons/{id}/submit": {
      post: {
        summary: "Submit lesson answers",
        description: "Submit answers for a lesson and get results",
        tags: ["Submissions"],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Lesson ID",
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/SubmitRequest",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Submission results",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/SubmitResponse",
                },
              },
            },
          },
          "400": {
            description: "Invalid request data",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
          "404": {
            description: "Lesson not found",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
        },
      },
    },
    "/api/profile": {
      get: {
        summary: "Get user profile",
        description: "Retrieve user profile with stats and progress",
        tags: ["Profile"],
        responses: {
          "200": {
            description: "User profile data",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UserProfile",
                },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error",
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      LessonWithProgress: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Lesson ID",
          },
          title: {
            type: "string",
            description: "Lesson title",
          },
          description: {
            type: "string",
            description: "Lesson description",
          },
          order: {
            type: "integer",
            description: "Lesson order",
          },
          progress: {
            type: "number",
            minimum: 0,
            maximum: 1,
            description: "Progress percentage (0-1)",
          },
          isCompleted: {
            type: "boolean",
            description: "Whether the lesson is completed",
          },
          completedProblems: {
            type: "integer",
            description: "Number of completed problems",
          },
          totalProblems: {
            type: "integer",
            description: "Total number of problems",
          },
        },
        required: [
          "id",
          "title",
          "description",
          "order",
          "progress",
          "isCompleted",
          "completedProblems",
          "totalProblems",
        ],
      },
      LessonWithProblems: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Lesson ID",
          },
          title: {
            type: "string",
            description: "Lesson title",
          },
          description: {
            type: "string",
            description: "Lesson description",
          },
          problems: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Problem",
            },
          },
        },
        required: ["id", "title", "description", "problems"],
      },
      Problem: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Problem ID",
          },
          question: {
            type: "string",
            description: "Problem question",
          },
          type: {
            type: "string",
            enum: ["multiple_choice", "input"],
            description: "Problem type",
          },
          order: {
            type: "integer",
            description: "Problem order",
          },
          options: {
            type: "array",
            items: {
              $ref: "#/components/schemas/ProblemOption",
            },
            description: "Options for multiple choice problems",
          },
        },
        required: ["id", "question", "type", "order"],
      },
      ProblemOption: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Option ID",
          },
          text: {
            type: "string",
            description: "Option text",
          },
        },
        required: ["id", "text"],
      },
      SubmitRequest: {
        type: "object",
        properties: {
          attempt_id: {
            type: "string",
            description: "Unique attempt identifier",
          },
          answers: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Answer",
            },
            description: "User answers",
          },
        },
        required: ["attempt_id", "answers"],
      },
      Answer: {
        type: "object",
        properties: {
          problem_id: {
            oneOf: [
              {
                type: "string",
                format: "uuid",
                description: "Problem ID as UUID string",
              },
              {
                type: "integer",
                description: "Problem ID as integer",
              },
            ],
            description: "Problem ID (supports both UUID string and integer formats)",
          },
          option_id: {
            oneOf: [
              {
                type: "string",
                format: "uuid",
                description: "Selected option ID as UUID string (for multiple choice)",
              },
              {
                type: "integer",
                description: "Selected option ID as integer (for multiple choice)",
              },
            ],
            description: "Selected option ID (supports both UUID string and integer formats)",
          },
          value: {
            type: "string",
            description: "User input value (for input problems)",
          },
        },
        required: ["problem_id"],
      },
      SubmitResponse: {
        type: "object",
        properties: {
          correct_count: {
            type: "integer",
            description: "Number of correct answers",
          },
          earned_xp: {
            type: "integer",
            description: "XP earned from this submission",
          },
          new_total_xp: {
            type: "integer",
            description: "New total XP after submission",
          },
          streak: {
            $ref: "#/components/schemas/Streak",
          },
          lesson_progress: {
            type: "number",
            minimum: 0,
            maximum: 1,
            description: "Lesson progress percentage",
          },
        },
        required: [
          "correct_count",
          "earned_xp",
          "new_total_xp",
          "streak",
          "lesson_progress",
        ],
      },
      Streak: {
        type: "object",
        properties: {
          current: {
            type: "integer",
            description: "Current streak days",
          },
          best: {
            type: "integer",
            description: "Best streak days",
          },
        },
        required: ["current", "best"],
      },
      UserProfile: {
        type: "object",
        properties: {
          total_xp: {
            type: "integer",
            description: "Total XP earned",
          },
          current_streak: {
            type: "integer",
            description: "Current streak days",
          },
          best_streak: {
            type: "integer",
            description: "Best streak days",
          },
          progress_percentage: {
            type: "number",
            minimum: 0,
            maximum: 100,
            description: "Overall progress percentage",
          },
          lessons_completed: {
            type: "integer",
            description: "Number of completed lessons",
          },
          total_lessons: {
            type: "integer",
            description: "Total number of lessons",
          },
        },
        required: [
          "total_xp",
          "current_streak",
          "best_streak",
          "progress_percentage",
          "lessons_completed",
          "total_lessons",
        ],
      },
      Error: {
        type: "object",
        properties: {
          error: {
            type: "string",
            description: "Error type",
          },
          message: {
            type: "string",
            description: "Error message",
          },
        },
        required: ["error", "message"],
      },
    },
  },
  tags: [
    {
      name: "Lessons",
      description: "Lesson management endpoints",
    },
    {
      name: "Submissions",
      description: "Answer submission endpoints",
    },
    {
      name: "Profile",
      description: "User profile endpoints",
    },
  ],
};
