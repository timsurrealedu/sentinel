import type { Rule } from "./types.js";

export const rules: readonly Rule[] = [
  {
    id: "aws-access-key-id",
    name: "AWS Access Key ID",
    description: "An AWS access key ID is embedded in source code.",
    severity: "critical",
    pattern: /AKIA[0-9A-Z]{16}/g,
    recommendation:
      "Rotate the AWS key immediately, remove it from the repository, and use a secret manager or environment variable.",
  },
  {
    id: "github-token",
    name: "GitHub Token",
    description: "A GitHub access token is embedded in source code.",
    severity: "high",
    pattern: /(?:ghp_[A-Za-z0-9_]{36,}|github_pat_[A-Za-z0-9_]{20,})/g,
    recommendation:
      "Revoke the token in GitHub settings and move the replacement to a secret manager or environment variable.",
  },
  {
    id: "slack-token",
    name: "Slack Token",
    description: "A Slack token is embedded in source code.",
    severity: "high",
    pattern: /xox[baprs]-[A-Za-z0-9-]{10,}/g,
    recommendation:
      "Revoke the token in Slack and store its replacement outside source control.",
  },
  {
    id: "google-api-key",
    name: "Google API Key",
    description: "A Google API key is embedded in source code.",
    severity: "high",
    pattern: /AIza[0-9A-Za-z_-]{35}/g,
    recommendation:
      "Restrict and rotate the API key, then move it outside source control.",
  },
  {
    id: "private-key",
    name: "Private Key Block",
    description: "A private key block begins in this file.",
    severity: "critical",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
    recommendation:
      "Remove the private key, rotate it, and store the replacement securely.",
  },
  {
    id: "database-url",
    name: "Database URL With Credentials",
    description: "A database connection URL contains credentials.",
    severity: "high",
    pattern:
      /(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:@/]+:[^\s@/]+@[^\s"'`]+/gi,
    recommendation:
      "Move the URL to a secret manager or environment variable and rotate its password.",
  },
  {
    id: "hardcoded-password",
    name: "Hardcoded Password",
    description: "A password-like variable contains a literal value.",
    severity: "medium",
    pattern:
      /\b(?:password|passwd|pwd|db_password)\b\s*[:=]\s*["']([^"'\r\n]{4,})["']/gi,
    secretGroup: 1,
    recommendation:
      "Remove the password from source code and use a secret manager or environment variable.",
  },
  {
    id: "jwt-token",
    name: "JWT Token",
    description: "A JSON Web Token is embedded in source code.",
    severity: "medium",
    pattern: /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
    recommendation:
      "Remove the JWT from source control and rotate it if it may still be valid.",
  },
  {
    id: "generic-api-key",
    name: "Generic API Key",
    description: "An API key-like variable contains a literal value.",
    severity: "medium",
    pattern:
      /\b(?:api[_-]?key|access[_-]?token|secret[_-]?key)\b\s*[:=]\s*["']([^"'\r\n]{12,})["']/gi,
    secretGroup: 1,
    recommendation:
      "Move the value to a secret manager or environment variable and rotate it.",
  },
  {
    id: "sensitive-env-value",
    name: "Sensitive .env Value",
    description: "A .env file contains a sensitive value.",
    severity: "medium",
    pattern:
      /^\s*(?:PASSWORD|PASSWD|PWD|API_KEY|ACCESS_TOKEN|SECRET_KEY)\s*=\s*["']?([^\s"']{4,})["']?\s*$/gim,
    secretGroup: 1,
    filePattern: /(?:^|\/)\.env(?:\.|$)/,
    recommendation:
      "Keep .env files out of version control and rotate any exposed credentials.",
  },
];
