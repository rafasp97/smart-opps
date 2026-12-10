param(
  [string]$ApiUrl = "http://localhost:3000/logs",
  [int]$DelayMilliseconds = 1500
)

$logs = @(
  @{ level = "ERROR"; environment = "production"; app = "payment-api"; value = "2026-12-09T09:14:22Z ERROR PostgreSQL connection refused at db-primary.internal:5432 after 5 retries. Request POST /payments timed out." },
  @{ level = "WARN"; environment = "production"; app = "checkout-api"; value = "2026-12-09T09:18:04Z WARN Payment provider latency exceeded 3 seconds for 27% of requests during the last 5 minutes." },
  @{ level = "INFO"; environment = "production"; app = "inventory-worker"; value = "2026-12-09T09:20:10Z INFO Inventory sync completed: 1842 products processed in 12.8 seconds; 3 records skipped because sku was missing." },
  @{ level = "WARN"; environment = "staging"; app = "auth-service"; value = "2026-12-09T09:23:31Z WARN Rate limit threshold reached for client 10.0.4.22: 120 requests received in 60 seconds." },
  @{ level = "ERROR"; environment = "production"; app = "notification-worker"; value = "2026-12-09T09:27:48Z ERROR SMTP authentication failed for mail relay smtp.internal:587. Message batch 8841 was returned to the queue." },
  @{ level = "WARN"; environment = "production"; app = "orders-worker"; value = "2026-12-09T09:31:02Z WARN Queue orders.high reached 4820 pending messages; oldest message has been waiting for 6 minutes." },
  @{ level = "WARN"; environment = "staging"; app = "catalog-api"; value = "2026-12-09T09:34:19Z WARN Query GET /catalog/search took 2.42 seconds. Database reported 38 rows examined for 2 returned results." },
  @{ level = "ERROR"; environment = "production"; app = "shipping-api"; value = "2026-12-09T09:37:55Z ERROR Carrier response could not be parsed for shipment SHP-20841: unexpected end of JSON input. HTTP status was 502." },
  @{ level = "INFO"; environment = "production"; app = "reports-worker"; value = "2026-12-09T09:41:16Z INFO Daily sales report generated for 12,408 orders and uploaded to reports/daily/2026-12-09.csv." },
  @{ level = "WARN"; environment = "production"; app = "session-service"; value = "2026-12-09T09:44:03Z WARN Redis primary disconnected. Client reconnected to redis-replica-2 after 1.8 seconds." },
  @{ level = "ERROR"; environment = "production"; app = "webhook-dispatcher"; value = "2026-12-09T09:47:27Z ERROR Webhook delivery to https://partner.example/events failed with HTTP 503 after 4 attempts." },
  @{ level = "INFO"; environment = "production"; app = "backup-worker"; value = "2026-12-09T09:50:12Z INFO PostgreSQL backup completed successfully. Snapshot size 3.7 GB; duration 46 seconds." },
  @{ level = "DEBUG"; environment = "development"; app = "auth-service"; value = "2026-12-09T09:53:44Z DEBUG Token validation completed in 14 ms using key version v3. Audience claim matched smart-opps-web." },
  @{ level = "ERROR"; environment = "staging"; app = "payment-api"; value = "2026-12-09T09:56:08Z ERROR Database transaction rolled back while saving payment PAY-99128: unique constraint payments_provider_reference_key was violated." },
  @{ level = "WARN"; environment = "production"; app = "product-api"; value = "2026-12-09T10:00:21Z WARN Cache hit ratio for product detail fell to 41%, below the configured 75% target." },
  @{ level = "INFO"; environment = "staging"; app = "search-indexer"; value = "2026-12-09T10:04:50Z INFO Search index refresh finished. 930 documents updated and 12 removed in 8.4 seconds." },
  @{ level = "ERROR"; environment = "production"; app = "auth-service"; value = "2026-12-09T10:08:17Z ERROR JWT signing key could not be loaded from the configured secret provider. Login request was rejected." },
  @{ level = "WARN"; environment = "production"; app = "invoice-worker"; value = "2026-12-09T10:12:43Z WARN Queue invoices.pending has 716 messages. Consumer throughput is 8 messages per second, below the 20 msg/s target." },
  @{ level = "DEBUG"; environment = "development"; app = "gateway-api"; value = "2026-12-09T10:16:06Z DEBUG Incoming request GET /health completed with status 200 in 4 ms from 127.0.0.1." },
  @{ level = "ERROR"; environment = "production"; app = "orders-api"; value = "2026-12-09T10:19:38Z ERROR Order ORD-40813 failed during inventory reservation. Compensation step restored the cart, but the order remains pending." },
  @{ level = "WARN"; environment = "staging"; app = "file-service"; value = "2026-12-09T10:23:11Z WARN Upload to object storage took 9.6 seconds for a 14 MB file. Client retry was not requested." },
  @{ level = "INFO"; environment = "production"; app = "customer-api"; value = "2026-12-09T10:26:49Z INFO Customer export completed for 326 accounts. CSV was stored in exports/customers/2026-12-09.csv." },
  @{ level = "CRITICAL"; environment = "production"; app = "payment-api"; value = "2026-12-09T10:30:02Z CRITICAL Connection pool exhausted: 50 of 50 PostgreSQL connections are active. New checkout requests are failing." },
  @{ level = "INFO"; environment = "production"; app = "orders-worker"; value = "2026-12-09T10:34:27Z INFO Queue consumer recovered after the broker reconnect. 218 delayed order events were processed successfully." }
)

$succeeded = 0
$failed = 0

Write-Host "Enviando $($logs.Count) logs para $ApiUrl"
Write-Host "Cada registro chama a Groq e pode levar alguns segundos."

for ($index = 0; $index -lt $logs.Count; $index++) {
  $log = $logs[$index]
  $number = $index + 1

  try {
    Invoke-RestMethod `
      -Uri $ApiUrl `
      -Method Post `
      -ContentType "application/json" `
      -Body ($log | ConvertTo-Json -Compress) `
      -TimeoutSec 180 `
      -ErrorAction Stop | Out-Null

    $succeeded++
    Write-Host ("[{0}/{1}] OK  {2} · {3}" -f $number, $logs.Count, $log.level, $log.app) -ForegroundColor Green
  }
  catch {
    $failed++
    Write-Warning ("[{0}/{1}] Falhou {2} · {3}: {4}" -f $number, $logs.Count, $log.level, $log.app, $_.Exception.Message)
  }

  if ($index -lt ($logs.Count - 1) -and $DelayMilliseconds -gt 0) {
    Start-Sleep -Milliseconds $DelayMilliseconds
  }
}

Write-Host "Concluído: $succeeded salvos, $failed com erro."
Write-Host "Atualize o dashboard para carregar os registros do histórico."
