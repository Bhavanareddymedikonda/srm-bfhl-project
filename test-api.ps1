# PowerShell API Testing Script
# Usage: .\test-api.ps1 -TestType simple
# Or: .\test-api.ps1  (runs default test)

param(
    [string]$TestType = "simple"
)

# Colors
$green = 'Green'
$red = 'Red'
$yellow = 'Yellow'
$cyan = 'Cyan'
$blue = 'Blue'

# Base URL
$baseUrl = "http://localhost:5000"

# Test cases
$tests = @{
    "simple" = @{
        name = "Simple Linear Tree"
        data = @("A->B", "B->C", "C->D")
        description = "Single tree with 4 nodes"
    }
    "multiple" = @{
        name = "Multiple Trees"
        data = @("A->B", "C->D", "E->F")
        description = "3 independent trees"
    }
    "cycle" = @{
        name = "Cycle Detection"
        data = @("A->B", "B->C", "C->A")
        description = "Cycle detection test"
    }
    "invalid" = @{
        name = "Invalid Entries"
        data = @("A->B", "hello", "1->2", "B->C")
        description = "Test invalid input handling"
    }
    "duplicate" = @{
        name = "Duplicate Edges"
        data = @("A->B", "A->B", "B->C")
        description = "Test duplicate detection"
    }
}

Write-Host "================================================" -ForegroundColor $blue
Write-Host "🧪 API Testing - POST /bfhl" -ForegroundColor $blue
Write-Host "================================================" -ForegroundColor $blue
Write-Host ""

# Check if test type exists
if (-not $tests.ContainsKey($TestType)) {
    Write-Host "❌ Unknown test type: $TestType" -ForegroundColor $red
    Write-Host "Available tests:" -ForegroundColor $yellow
    $tests.Keys | ForEach-Object {
        Write-Host "  - $_" -ForegroundColor $cyan
    }
    exit 1
}

$test = $tests[$TestType]

Write-Host "📋 Test: $($test.name)" -ForegroundColor $cyan
Write-Host "Description: $($test.description)" -ForegroundColor $yellow
Write-Host ""

# Create request body
$body = @{
    data = $test.data
    user_id = "bhavana_24042026"
    email_id = "bhavana@srm.edu"
    college_roll_number = "RA2311026010046"
} | ConvertTo-Json

Write-Host "📤 Request Body:" -ForegroundColor $cyan
Write-Host $body -ForegroundColor $green
Write-Host ""

# Make request
Write-Host "📨 Sending request..." -ForegroundColor $yellow

$stopwatch = [System.Diagnostics.Stopwatch]::StartNew()

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/bfhl" `
        -Method POST `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $body `
        -ErrorAction Stop
    
    $stopwatch.Stop()
    $duration = $stopwatch.ElapsedMilliseconds
    
    Write-Host "✓ Success ($duration ms)" -ForegroundColor $green
    Write-Host ""
    
    # Show response
    Write-Host "📥 Response:" -ForegroundColor $cyan
    Write-Host ""
    
    if ($response.status -eq "success") {
        Write-Host "Status: SUCCESS" -ForegroundColor $green
        Write-Host ""
        
        Write-Host "📊 Summary:" -ForegroundColor $cyan
        Write-Host "  Total Trees: $($response.summary.total_trees)"
        Write-Host "  Total Cycles: $($response.summary.total_cycles)"
        Write-Host "  Largest Tree Root: $($response.summary.largest_tree_root)"
        Write-Host ""
        
        Write-Host "🌳 Hierarchies:" -ForegroundColor $cyan
        $response.hierarchies | ForEach-Object {
            Write-Host "  Root: $($_.root), Depth: $($_.depth), Cycle: $($_.has_cycle)"
        }
        Write-Host ""
        
        if ($response.invalid_entries.Count -gt 0) {
            Write-Host "⚠️  Invalid Entries:" -ForegroundColor $yellow
            $response.invalid_entries | ForEach-Object {
                Write-Host "  - $_"
            }
            Write-Host ""
        }
        
        if ($response.duplicate_edges.Count -gt 0) {
            Write-Host "🔄 Duplicate Edges:" -ForegroundColor $yellow
            $response.duplicate_edges | ForEach-Object {
                Write-Host "  - $_"
            }
            Write-Host ""
        }
        
        if ($response.database_id) {
            Write-Host "💾 Database ID: $($response.database_id)" -ForegroundColor $green
        }
    }
    else {
        Write-Host "Status: ERROR - $($response.message)" -ForegroundColor $red
    }
}
catch {
    $stopwatch.Stop()
    Write-Host "✗ Request Failed" -ForegroundColor $red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor $red
    Write-Host ""
    Write-Host "💡 Troubleshooting:" -ForegroundColor $yellow
    Write-Host "  1. Make sure server is running: npm run dev"
    Write-Host "  2. Check MongoDB is running: mongod"
    Write-Host "  3. Verify the API endpoint is accessible"
    Write-Host ""
    exit 1
}

Write-Host "================================================" -ForegroundColor $blue
Write-Host "✓ Test Complete" -ForegroundColor $green
Write-Host "================================================" -ForegroundColor $blue
Write-Host ""
