import yaml from 'js-yaml';
import type { OpenAPI } from 'openapi-types';

export async function loadOpenApiSpec(url: string): Promise<OpenAPI.Document> {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch OpenAPI spec from ${url}`);
        }
        const text = await response.text();
        const parsed = yaml.load(text) as OpenAPI.Document;

        // Validate minimally
        if (!parsed || !(parsed as any).openapi || !(parsed as any).info) {
            throw new Error("Invalid OpenAPI specification.");
        }
        return parsed;
    } catch (err) {
        console.error("Error loading OpenAPI spec", err);
        throw err;
    }
}
