exports.handler = async (event) => {
  const path = event.path || '';
  const method = event.httpMethod || 'GET';
  
  console.log('API:', path, 'Method:', method);

  try {
    if (path.includes('overview')) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiVersion: '1.0.0',
          status: 'ready',
          repos: [],
          projects: [],
          settings: { allowEdits: false, theme: 'auto' }
        })
      };
    }

    if (path.includes('settings')) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: 'auto',
          allowEdits: false,
          repos: [],
          instructions: {}
        })
      };
    }

    if (path.includes('repos')) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repos: [] })
      };
    }

    if (path.includes('queue') || path.includes('jobs') || 
        path.includes('projects') || path.includes('pulse')) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: [] })
      };
    }

    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Not found', path })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: error.message })
    };
  }
};
