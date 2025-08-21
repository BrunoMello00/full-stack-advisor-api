const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo 100 requests por IP
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(limiter);
app.use(express.json({ limit: '10mb' }));

// Configurações das APIs externas
const STACK_OVERFLOW_API = 'https://api.stackexchange.com/2.3';
const GITHUB_API = 'https://api.github.com';
const NPM_API = 'https://registry.npmjs.org';

// Rota principal - Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Full-Stack Code Advisor API is running!',
    version: '1.0.0',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    endpoints: {
      refactor: 'POST /refactor',
      stackoverflow: 'GET /stackoverflow-search?q=query',
      npm: 'GET /npm-package/:packageName',
      github: 'GET /github-search?q=query',
      compatibility: 'GET /browser-compatibility/:feature'
    }
  });
});

// 1. Endpoint de refatoração de código
app.post('/refactor', async (req, res) => {
  try {
    const { language, code } = req.body;

    if (!language || !code) {
      return res.status(400).json({
        error: 'Language and code are required',
        example: {
          language: 'javascript',
          code: 'var x = 1; if (x == 1) console.log("hello");'
        }
      });
    }

    const refactoredCode = analyzeAndRefactorCode(code, language);
    const explanations = generateExplanations(code, language);
    const securityIssues = detectSecurityIssues(code, language);

    res.json({
      refactored_code: refactoredCode,
      explanations: explanations,
      security_improvements: securityIssues,
      metrics: {
        original_lines: code.split('\n').length,
        refactored_lines: refactoredCode.split('\n').length,
        complexity_reduction: calculateComplexityReduction(code, refactoredCode),
        language: language
      }
    });

  } catch (error) {
    console.error('Error in /refactor:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'production' ? 'Refactoring failed' : error.message
    });
  }
});

// 2. Busca no Stack Overflow
app.get('/stackoverflow-search', async (req, res) => {
  try {
    const { q, tagged, language } = req.query;

    if (!q) {
      return res.status(400).json({
        error: 'Query parameter "q" is required',
        example: '/stackoverflow-search?q=react hooks&tagged=javascript'
      });
    }

    const params = {
      order: 'desc',
      sort: 'relevance',
      q: q,
      site: 'stackoverflow',
      filter: 'withbody',
      pagesize: 5
    };

    if (tagged) params.tagged = tagged;
    if (language) params.tagged = language;

    const response = await axios.get(`${STACK_OVERFLOW_API}/search/advanced`, {
      params: params,
      timeout: 10000
    });

    const questions = response.data.items.map(item => ({
      title: item.title,
      link: item.link,
      score: item.score,
      answer_count: item.answer_count,
      tags: item.tags,
      creation_date: new Date(item.creation_date * 1000).toISOString(),
      excerpt: item.body_markdown ? item.body_markdown.substring(0, 200) + '...' : '',
      is_answered: item.is_answered
    }));

    res.json({
      success: true,
      query: q,
      questions: questions,
      total_results: response.data.total,
      has_more: response.data.has_more
    });

  } catch (error) {
    console.error('Error in /stackoverflow-search:', error);
    res.status(500).json({
      error: 'Error searching Stack Overflow',
      message: error.response?.data?.error_message || error.message
    });
  }
});

// 3. Informações de pacotes NPM
app.get('/npm-package/:packageName', async (req, res) => {
  try {
    const { packageName } = req.params;

    const response = await axios.get(`${NPM_API}/${packageName}`, {
      timeout: 10000
    });
    
    const data = response.data;
    const latestVersion = data['dist-tags'].latest;
    const versionData = data.versions[latestVersion];

    res.json({
      success: true,
      package: {
        name: data.name,
        version: latestVersion,
        description: data.description,
        author: data.author,
        license: data.license,
        homepage: data.homepage,
        repository: data.repository,
        keywords: data.keywords || [],
        dependencies: versionData.dependencies || {},
        devDependencies: versionData.devDependencies || {},
        last_publish: data.time[latestVersion],
        weekly_downloads: await getNpmDownloads(packageName),
        size: versionData.dist?.unpackedSize
      }
    });

  } catch (error) {
    console.error('Error in /npm-package:', error);
    if (error.response && error.response.status === 404) {
      res.status(404).json({
        error: 'Package not found',
        package_name: req.params.packageName
      });
    } else {
      res.status(500).json({
        error: 'Error fetching NPM package info',
        message: error.message
      });
    }
  }
});

// 4. Busca no GitHub
app.get('/github-search', async (req, res) => {
  try {
    const { q, language, sort = 'stars', type = 'repositories' } = req.query;

    if (!q) {
      return res.status(400).json({
        error: 'Query parameter "q" is required',
        example: '/github-search?q=react&language=javascript&sort=stars'
      });
    }

    let searchQuery = q;
    if (language) {
      searchQuery += ` language:${language}`;
    }

    const endpoint = type === 'code' ? '/search/code' : '/search/repositories';
    
    const response = await axios.get(`${GITHUB_API}${endpoint}`, {
      params: {
        q: searchQuery,
        sort: sort,
        per_page: 10
      },
      timeout: 10000,
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Full-Stack-Code-Advisor'
      }
    });

    const results = response.data.items.map(item => ({
      name: item.name,
      full_name: item.full_name,
      description: item.description,
      html_url: item.html_url,
      stars: item.stargazers_count,
      forks: item.forks_count,
      language: item.language,
      updated_at: item.updated_at,
      topics: item.topics || [],
      license: item.license?.name,
      default_branch: item.default_branch
    }));

    res.json({
      success: true,
      query: searchQuery,
      results: results,
      total_count: response.data.total_count
    });

  } catch (error) {
    console.error('Error in /github-search:', error);
    res.status(500).json({
      error: 'Error searching GitHub',
      message: error.response?.data?.message || error.message
    });
  }
});

// 5. Compatibilidade de navegadores
app.get('/browser-compatibility/:feature', async (req, res) => {
  try {
    const { feature } = req.params;
    
    const compatibility = generateBrowserCompatibility(feature);

    res.json({
      success: true,
      feature: feature,
      compatibility: compatibility
    });

  } catch (error) {
    console.error('Error in /browser-compatibility:', error);
    res.status(500).json({
      error: 'Error checking browser compatibility',
      message: error.message
    });
  }
});

// Funções auxiliares
function analyzeAndRefactorCode(code, language) {
  let refactored = code;

  switch (language.toLowerCase()) {
    case 'javascript':
    case 'typescript':
      refactored = refactored
        .replace(/var\s+(\w+)/g, 'const $1')
        .replace(/==\s/g, '=== ')
        .replace(/!=\s/g, '!== ')
        .replace(/function\s*\(/g, 'function (')
        .replace(/\)\s*{/g, ') {');
      break;
      
    case 'python':
      refactored = refactored
        .replace(/\t/g, '    ')
        .replace(/\blen\((.+?)\)\s*==\s*0\b/g, 'not $1')
        .replace(/\blen\((.+?)\)\s*>\s*0\b/g, 'bool($1)');
      break;
      
    case 'java':
      refactored = refactored
        .replace(/String\s+(\w+)\s*=\s*new\s+String\(/g, 'String $1 = ')
        .replace(/\.equals\(\"([^"]*)\"\)/g, '.equals("$1")');
      break;
  }

  return refactored;
}

function generateExplanations(original, language) {
  const explanations = [];

  if (original.includes('var ')) {
    explanations.push('Substituído "var" por "const" para melhor escopo e prevenir reatribuição acidental');
  }

  if (original.includes('== ') && !original.includes('=== ')) {
    explanations.push('Substituído "==" por "===" para comparação estrita e evitar coerção de tipos');
  }

  if (original.includes('!= ') && !original.includes('!== ')) {
    explanations.push('Substituído "!=" por "!==" para comparação estrita');
  }

  if (language.toLowerCase() === 'python') {
    if (original.includes('len(') && original.includes('== 0')) {
      explanations.push('Substituído "len(x) == 0" por "not x" - mais pythônico e legível');
    }
  }

  if (explanations.length === 0) {
    explanations.push('Código já segue as principais boas práticas para ' + language);
  }

  return explanations;
}

function detectSecurityIssues(code, language) {
  const issues = [];

  if (code.includes('eval(')) {
    issues.push('Uso de eval() detectado - risco de injeção de código');
  }

  if (code.includes('innerHTML') && code.includes('+')) {
    issues.push('Possível vulnerabilidade XSS em innerHTML - considere usar textContent');
  }

  if (code.includes('document.write(')) {
    issues.push('document.write() é inseguro - use métodos DOM modernos');
  }

  if (language.toLowerCase() === 'sql' || code.toLowerCase().includes('select ')) {
    if (code.includes("' +") || code.includes('" +')) {
      issues.push('Possível SQL injection - use prepared statements');
    }
  }

  return issues;
}

function calculateComplexityReduction(original, refactored) {
  const originalComplexity = original.split('\n').length + (original.match(/if|for|while|switch/g) || []).length;
  const refactoredComplexity = refactored.split('\n').length + (refactored.match(/if|for|while|switch/g) || []).length;
  
  return Math.max(0, ((originalComplexity - refactoredComplexity) / originalComplexity * 100).toFixed(1));
}

async function getNpmDownloads(packageName) {
  try {
    const response = await axios.get(`https://api.npmjs.org/downloads/point/last-week/${packageName}`);
    return response.data.downloads;
  } catch {
    return 'N/A';
  }
}

function generateBrowserCompatibility(feature) {
  const compatibilityDb = {
    'flexbox': {
      chrome: { version: '29+', support: 'full' },
      firefox: { version: '22+', support: 'full' },
      safari: { version: '9+', support: 'full' },
      edge: { version: '12+', support: 'full' },
      ie: { version: '11', support: 'partial' }
    },
    'grid': {
      chrome: { version: '57+', support: 'full' },
      firefox: { version: '52+', support: 'full' },
      safari: { version: '10.1+', support: 'full' },
      edge: { version: '16+', support: 'full' },
      ie: { version: 'none', support: 'none' }
    },
    'async-await': {
      chrome: { version: '55+', support: 'full' },
      firefox: { version: '52+', support: 'full' },
      safari: { version: '10.1+', support: 'full' },
      edge: { version: '14+', support: 'full' },
      ie: { version: 'none', support: 'none' }
    }
  };

  return compatibilityDb[feature.toLowerCase()] || {
    chrome: { version: '90+', support: 'unknown' },
    firefox: { version: '88+', support: 'unknown' },
    safari: { version: '14+', support: 'unknown' },
    edge: { version: '90+', support: 'unknown' },
    ie: { version: 'none', support: 'none' }
  };
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : error.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    available_endpoints: [
      'GET /',
      'POST /refactor',
      'GET /stackoverflow-search',
      'GET /npm-package/:packageName',
      'GET /github-search',
      'GET /browser-compatibility/:feature'
    ]
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Full-Stack Code Advisor API running on port ${PORT}`);
  console.log(`📖 Health check: http://localhost:${PORT}/`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
