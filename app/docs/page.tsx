"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

interface ApiSpec {
  info: {
    title: string;
    description: string;
    version: string;
  };
  paths: Record<string, Record<string, ApiMethod>>;
  components: {
    schemas: Record<string, unknown>;
  };
  tags: Array<{
    name: string;
    description: string;
  }>;
}

interface ApiMethod {
  summary: string;
  description: string;
  tags?: string[];
  parameters?: ApiParameter[];
  requestBody?: {
    content: {
      "application/json": {
        schema: {
          $ref: string;
        };
      };
    };
  };
  responses: Record<string, ApiResponse>;
}

interface ApiParameter {
  name: string;
  in: string;
  description: string;
}

interface ApiResponse {
  description: string;
  content?: {
    "application/json": {
      schema: {
        $ref: string;
      };
    };
  };
}

export default function DocsPage() {
  const [spec, setSpec] = useState<ApiSpec | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/docs/spec")
      .then((res) => res.json())
      .then((data) => {
        setSpec(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading API spec:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-400 mx-auto"></div>
          <p className="mt-4 text-stone-600">Loading API Documentation...</p>
        </div>
      </div>
    );
  }

  if (!spec) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-600">Failed to load API documentation</p>
          <Link
            href="/"
            className="text-stone-600 hover:underline mt-2 inline-block"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const endpoints = Object.entries(spec.paths).map(([path, methods]) => ({
    path,
    methods: Object.entries(methods).map(([method, details]) => ({
      method: method.toUpperCase(),
      ...details,
    })),
  }));

  return (
    <div className="min-h-screen bg-[#f8f6f0]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-stone-100 border border-stone-300 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-stone-700" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-stone-800">
                  {spec.info.title}
                </h1>
                <p className="text-sm text-stone-600">
                  {spec.info.description}
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm border border-stone-300 rounded-lg px-4 py-2 hover:bg-stone-50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-stone-600" />
              <span className="font-medium">Back to App</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm sticky top-8">
              <h2 className="text-lg font-semibold text-stone-800 mb-4">
                API Endpoints
              </h2>
              <nav className="space-y-2">
                {spec.tags.map((tag) => (
                  <div key={tag.name} className="space-y-2">
                    <h3 className="text-sm font-medium text-stone-700 uppercase tracking-wide">
                      {tag.name}
                    </h3>
                    <div className="space-y-1">
                      {endpoints
                        .filter((endpoint) =>
                          endpoint.methods.some((method) =>
                            method.tags?.includes(tag.name),
                          ),
                        )
                        .map((endpoint) => (
                          <a
                            key={endpoint.path}
                            href={`#${endpoint.path.replace(/\//g, "-").slice(1)}`}
                            className="block text-sm text-stone-600 hover:text-stone-800 hover:bg-stone-50 px-2 py-1 rounded transition-colors"
                          >
                            {endpoint.methods[0]?.method} {endpoint.path}
                          </a>
                        ))}
                    </div>
                  </div>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {endpoints.map((endpoint) => (
              <div
                key={endpoint.path}
                id={endpoint.path.replace(/\//g, "-").slice(1)}
                className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm"
              >
                {endpoint.methods.map((method) => (
                  <div key={method.method} className="mb-6 last:mb-0">
                    <div className="flex items-center space-x-3 mb-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          method.method === "GET"
                            ? "bg-green-100 text-green-800"
                            : method.method === "POST"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {method.method}
                      </span>
                      <code className="text-sm bg-stone-100 px-2 py-1 rounded">
                        {endpoint.path}
                      </code>
                    </div>

                    <h3 className="text-lg font-semibold text-stone-800 mb-2">
                      {method.summary}
                    </h3>
                    <p className="text-stone-600 mb-4">{method.description}</p>

                    {/* Parameters */}
                    {method.parameters && method.parameters.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-stone-700 mb-2">
                          Parameters
                        </h4>
                        <div className="bg-stone-50 rounded-lg p-3">
                          {method.parameters?.map(
                            (param: ApiParameter, index: number) => (
                              <div
                                key={index}
                                className="flex items-center space-x-2 text-sm"
                              >
                                <span className="font-medium text-stone-800">
                                  {param.name}
                                </span>
                                <span className="text-stone-500">
                                  ({param.in})
                                </span>
                                <span className="text-stone-400">-</span>
                                <span className="text-stone-600">
                                  {param.description}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                    {/* Request Body */}
                    {method.requestBody && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-stone-700 mb-2">
                          Request Body
                        </h4>
                        <div className="bg-stone-50 rounded-lg p-3">
                          <pre className="text-sm text-stone-800 overflow-x-auto">
                            {JSON.stringify(
                              spec.components.schemas[
                                method.requestBody.content[
                                  "application/json"
                                ].schema?.$ref
                                  ?.split("/")
                                  .pop() || ""
                              ],
                              null,
                              2,
                            )}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Responses */}
                    <div>
                      <h4 className="text-sm font-medium text-stone-700 mb-2">
                        Responses
                      </h4>
                      <div className="space-y-2">
                        {Object.entries(method.responses).map(
                          ([code, response]: [string, ApiResponse]) => (
                            <div
                              key={code}
                              className="bg-stone-50 rounded-lg p-3"
                            >
                              <div className="flex items-center space-x-2 mb-2">
                                <span
                                  className={`px-2 py-1 rounded text-xs font-medium ${
                                    code.startsWith("2")
                                      ? "bg-green-100 text-green-800"
                                      : code.startsWith("4")
                                        ? "bg-yellow-100 text-yellow-800"
                                        : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {code}
                                </span>
                                <span className="text-sm text-stone-600">
                                  {response.description}
                                </span>
                              </div>
                              {response.content && (
                                <pre className="text-sm text-stone-800 overflow-x-auto">
                                  {JSON.stringify(
                                    spec.components.schemas[
                                      response.content?.[
                                        "application/json"
                                      ]?.schema?.$ref
                                        ?.split("/")
                                        .pop() || ""
                                    ],
                                    null,
                                    2,
                                  )}
                                </pre>
                              )}
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
