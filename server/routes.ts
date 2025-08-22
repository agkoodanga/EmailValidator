import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertApiKeySchema, insertValidationResultSchema } from "@shared/schema";
import multer from "multer";
import csvParser from "csv-parser";
import { Readable } from "stream";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: any) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and TXT files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      res.status(500).json({ error: 'Failed to fetch projects' });
    }
  });

  // Get project by ID
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json(project);
    } catch (error) {
      console.error('Error fetching project:', error);
      res.status(500).json({ error: 'Failed to fetch project' });
    }
  });

  // Create new project
  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      console.error('Error creating project:', error);
      res.status(400).json({ error: 'Invalid project data' });
    }
  });

  // Save API key
  app.post("/api/api-keys", async (req, res) => {
    try {
      const validatedData = insertApiKeySchema.parse(req.body);
      const apiKey = await storage.saveApiKey(validatedData);
      res.json({ success: true, id: apiKey.id });
    } catch (error) {
      console.error('Error saving API key:', error);
      res.status(400).json({ error: 'Invalid API key data' });
    }
  });

  // Get current API key
  app.get("/api/api-keys/current", async (req, res) => {
    try {
      const apiKey = await storage.getApiKey();
      if (!apiKey) {
        return res.json({ rapidApiKey: null });
      }
      res.json({ rapidApiKey: apiKey.rapidApiKey });
    } catch (error) {
      console.error('Error fetching API key:', error);
      res.status(500).json({ error: 'Failed to fetch API key' });
    }
  });

  // Validate emails
  app.post("/api/validate-emails", async (req, res) => {
    try {
      const { emails } = req.body;
      
      if (!Array.isArray(emails) || emails.length === 0) {
        return res.status(400).json({ error: 'No emails provided' });
      }

      const apiKey = await storage.getApiKey();
      if (!apiKey) {
        return res.status(400).json({ error: 'API key not configured' });
      }

      const results = [];
      const total = emails.length;
      let processed = 0;

      for (const email of emails) {
        try {
          // Validate email using RapidAPI
          const validationUrl = `https://validect-email-verification-v1.p.rapidapi.com/v1/verify?email=${encodeURIComponent(email)}`;
          
          const response = await fetch(validationUrl, {
            headers: {
              'x-rapidapi-host': 'validect-email-verification-v1.p.rapidapi.com',
              'x-rapidapi-key': apiKey.rapidApiKey
            }
          });

          let validationResult: any = { status: 'error' };
          let companyInfo: any = {};

          if (response.ok) {
            validationResult = await response.json();
          }

          // Extract domain and get company info
          const domain = email.split('@')[1];
          if (domain && validationResult.status === 'valid') {
            try {
              const scrapeUrl = 'https://scrapeninja.p.rapidapi.com/scrape';
              const scrapeResponse = await fetch(scrapeUrl, {
                method: 'POST',
                headers: {
                  'x-rapidapi-host': 'scrapeninja.p.rapidapi.com',
                  'x-rapidapi-key': apiKey.rapidApiKey,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url: `https://${domain}` })
              });

              if (scrapeResponse.ok) {
                const scrapeData = await scrapeResponse.json();
                companyInfo = {
                  domain,
                  info: scrapeData.data || 'No data found'
                };
              }
            } catch (scrapeError) {
              console.warn('Company info scraping failed:', scrapeError);
              companyInfo = { domain, info: 'Company info unavailable' };
            }
          }

          results.push({
            email,
            isValid: validationResult.status === 'valid',
            details: validationResult,
            companyInfo
          });

          processed++;
          
        } catch (emailError) {
          console.error(`Error validating ${email}:`, emailError);
          results.push({
            email,
            isValid: false,
            details: { status: 'error', message: 'Validation failed' },
            companyInfo: {}
          });
          processed++;
        }
      }

      const validCount = results.filter(r => r.isValid).length;
      const successRate = total > 0 ? Math.round((validCount / total) * 100) + '%' : '0%';

      // Create project for this validation
      const project = await storage.createProject({
        name: `Email Validation - ${new Date().toLocaleString()}`,
        type: 'email_validation',
        results: results,
        totalEmails: total,
        validEmails: validCount,
        successRate
      });

      res.json({
        projectId: project.id,
        results,
        progress: {
          processed,
          total,
          percentage: 100,
          validCount,
          invalidCount: total - validCount
        }
      });

    } catch (error) {
      console.error('Error validating emails:', error);
      res.status(500).json({ error: 'Email validation failed' });
    }
  });

  // Web search
  app.post("/api/web-search", async (req, res) => {
    try {
      const { query } = req.body;
      
      if (!query) {
        return res.status(400).json({ error: 'No search query provided' });
      }

      const apiKey = await storage.getApiKey();
      if (!apiKey) {
        return res.status(400).json({ error: 'API key not configured' });
      }

      const searchUrl = `https://real-time-web-search.p.rapidapi.com/ai-mode?prompt=${encodeURIComponent(query)}&gl=us&hl=en`;
      
      const response = await fetch(searchUrl, {
        headers: {
          'x-rapidapi-host': 'real-time-web-search.p.rapidapi.com',
          'x-rapidapi-key': apiKey.rapidApiKey
        }
      });

      const results = [];
      
      if (response.ok) {
        const searchData = await response.json();
        const searchResults = searchData.results || [];

        for (const item of searchResults.slice(0, 10)) { // Limit to 10 results
          const emails: string[] = [];
          
          // Scrape each URL for emails
          try {
            const scrapeUrl = 'https://scrapeninja.p.rapidapi.com/scrape';
            const scrapeResponse = await fetch(scrapeUrl, {
              method: 'POST',
              headers: {
                'x-rapidapi-host': 'scrapeninja.p.rapidapi.com',
                'x-rapidapi-key': apiKey.rapidApiKey,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ url: item.url })
            });

            if (scrapeResponse.ok) {
              const scrapeData = await scrapeResponse.json();
              const content = String(scrapeData.data || '');
              
              // Extract emails using regex
              const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
              const foundEmails = content.match(emailRegex) || [];
              emails.push(...Array.from(new Set(foundEmails))); // Remove duplicates
            }
          } catch (scrapeError) {
            console.warn(`Failed to scrape ${item.url}:`, scrapeError);
          }

          results.push({
            title: item.title || 'No title',
            url: item.url || '',
            snippet: item.snippet || 'No description',
            emails: emails.slice(0, 5) // Limit emails per result
          });
        }
      }

      // Create project for this search
      const project = await storage.createProject({
        name: `Web Search - ${query}`,
        type: 'web_search',
        results: results,
        totalEmails: results.reduce((sum, r) => sum + r.emails.length, 0),
        validEmails: 0,
        successRate: '0%'
      });

      res.json({
        projectId: project.id,
        results
      });

    } catch (error) {
      console.error('Error performing web search:', error);
      res.status(500).json({ error: 'Web search failed' });
    }
  });

  // File upload and parsing
  app.post("/api/upload-emails", upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const emails: string[] = [];
      
      if (req.file.mimetype === 'text/csv' || req.file.originalname.endsWith('.csv')) {
        // Parse CSV
        const stream = Readable.from(req.file.buffer);
        
        await new Promise((resolve, reject) => {
          stream
            .pipe(csvParser())
            .on('data', (row) => {
              // Look for email in various column names
              const possibleEmailColumns = ['email', 'Email', 'EMAIL', 'email_address', 'emailAddress'];
              for (const col of possibleEmailColumns) {
                if (row[col]) {
                  const email = row[col].trim();
                  if (email.includes('@')) {
                    emails.push(email);
                  }
                  break;
                }
              }
              
              // If no email column found, check all values
              if (emails.length === 0) {
                Object.values(row).forEach((value: any) => {
                  if (typeof value === 'string' && value.includes('@')) {
                    emails.push(value.trim());
                  }
                });
              }
            })
            .on('end', resolve)
            .on('error', reject);
        });
      } else {
        // Parse TXT (one email per line)
        const content = req.file.buffer.toString('utf-8');
        const lines = content.split('\n');
        
        lines.forEach((line: string) => {
          const email = line.trim();
          if (email && email.includes('@')) {
            emails.push(email);
          }
        });
      }

      // Remove duplicates
      const uniqueEmails = Array.from(new Set(emails));

      res.json({
        emails: uniqueEmails,
        count: uniqueEmails.length
      });

    } catch (error) {
      console.error('Error processing uploaded file:', error);
      res.status(500).json({ error: 'File processing failed' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
