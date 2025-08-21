# API Testing Examples

This document provides examples for testing the Recipe API endpoints using various tools.

## Base URL
```
http://localhost:5000/api
```

## 1. Get All Recipes (Paginated)

### curl Examples

```bash
# Get first page with default limit (10)
curl "http://localhost:5000/api/recipes"

# Get page 2 with 15 results per page
curl "http://localhost:5000/api/recipes?page=2&limit=15"

# Get page 1 with 25 results per page
curl "http://localhost:5000/api/recipes?page=1&limit=25"
```
