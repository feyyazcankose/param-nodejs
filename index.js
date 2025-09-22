require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const soap = require("soap");
const crypto = require("crypto");

const app = express();
const port = process.env.APP_PORT || 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

const wsdlUrl = process.env.PARAM_WSDLURL;

const clientCode = process.env.PARAM_CLIENTCODE;
const clientUsername = process.env.PARAM_CLIENTUSERNAME;
const clientPassword = process.env.PARAM_CLIENTPASSWORD;
const guid = process.env.PARAM_GUID;

const successUrl = `http://localhost:${port}/${process.env.PARAM_SUCCESS_URL_PATH}`;
const errorUrl = `http://localhost:${port}/${process.env.PARAM_ERROR_URL_PATH}`;

// Function to calculate Islem_Hash using SHA2B64 method
async function calculateIslemHash(securityStr) {
  try {
    const client = await soap.createClientAsync(wsdlUrl);
    const args = { param: securityStr };
    const result = await client.SHA2B64Async(args);
    console.log("SHA2B64 result:", result);

    if (
      result &&
      result[0] &&
      result[0].SHA2B64Result &&
      result[0].SHA2B64Result.trim() !== ""
    ) {
      return result[0].SHA2B64Result;
    } else {
      console.log(
        "SHA2B64 returned empty result, falling back to local SHA1 calculation"
      );
      // Fallback to local SHA1 calculation (ParamPOS standard)
      const hash = crypto
        .createHash("sha1")
        .update(securityStr, "utf8")
        .digest("base64");
      console.log("Local SHA1 hash:", hash);
      return hash;
    }
  } catch (error) {
    console.error("Error calculating hash:", error);
    console.log("Falling back to local SHA1 calculation due to error");
    // Fallback to local SHA1 calculation (ParamPOS standard)
    const hash = crypto
      .createHash("sha1")
      .update(securityStr, "utf8")
      .digest("base64");
    console.log("Local SHA1 hash:", hash);
    return hash;
  }
}

// Simple HTML form for payment
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>ParamPOS Payment Test</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 min-h-screen py-8">
      <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-800 mb-2">ParamPOS Payment Test</h1>
          <p class="text-gray-600">Official ParamPOS test environment</p>
        </div>

        <form action="/pay" method="post" class="space-y-6">
          <!-- Amount -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Amount (TL)</label>
            <input type="text" name="amount" value="1.00" required 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>

          <!-- Order ID -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Order ID</label>
            <input type="text" name="orderId" value="${Date.now()}" required 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>

          <!-- Card Holder -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Card Holder</label>
            <input type="text" name="cardHolder" value="John Doe" required 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>

          <!-- Test Card Selection -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Test Card Selection</label>
            <select id="cardSelect" onchange="fillCardData()" 
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select a test card...</option>
              <option value="4546711234567894|12|26|000|Ziraat Bankası - VISA">Ziraat Bankası - VISA (4546711234567894)</option>
              <option value="5571135571135575|12|26|000|Akbank - MASTERCARD">Akbank - MASTERCARD (5571135571135575)</option>
              <option value="4531444531442283|12|26|001|Halk Bankası - VISA">Halk Bankası - VISA (4531444531442283)</option>
              <option value="5818775818772285|12|26|001|Halk Bankası - MASTERCARD">Halk Bankası - MASTERCARD (5818775818772285)</option>
              <option value="4508034508034509|12|26|000|İş Bankası - VISA (Ticari)">İş Bankası - VISA Ticari (4508034508034509)</option>
              <option value="6501738564461396|12|26|000|İş Bankası - TROY (3DS)">İş Bankası - TROY 3DS (6501738564461396)</option>
              <option value="5406675406675403|12|26|000|İş Bankası - MASTERCARD">İş Bankası - MASTERCARD (5406675406675403)</option>
              <option value="5200190009721495|01|30|462|DenizBank - MASTERCARD">DenizBank - MASTERCARD (5200190009721495)</option>
              <option value="4400664070419701|01|25|123|QNB Finansbank - VISA">QNB Finansbank - VISA (4400664070419701)</option>
              <option value="4159560047417732|08|24|123|QNB Finansbank - VISA Debit">QNB Finansbank - VISA Debit (4159560047417732)</option>
              <option value="5421190122090656|04|28|916|Vakıf Bank - MASTERCARD">Vakıf Bank - MASTERCARD (5421190122090656)</option>
              <option value="5421190122944522|04|28|466|Vakıf Bank - MASTERCARD">Vakıf Bank - MASTERCARD (5421190122944522)</option>
              <option value="5521010140829928|12|29|691|Vakıf Bank - MASTERCARD">Vakıf Bank - MASTERCARD (5521010140829928)</option>
              <option value="4506349043174632|02|29|000|Yapı Kredi - VISA">Yapı Kredi - VISA (4506349043174632)</option>
              <option value="4506344230780754|10|28|000|Yapı Kredi - VISA">Yapı Kredi - VISA (4506344230780754)</option>
              <option value="4506344109967938|01|29|000|Yapı Kredi - VISA">Yapı Kredi - VISA (4506344109967938)</option>
              <option value="5400611063484835|05|28|000|Yapı Kredi - MASTERCARD">Yapı Kredi - MASTERCARD (5400611063484835)</option>
              <option value="5400611072814659|08|28|000|Yapı Kredi - MASTERCARD">Yapı Kredi - MASTERCARD (5400611072814659)</option>
              <option value="5400611056942989|10|28|000|Yapı Kredi - MASTERCARD">Yapı Kredi - MASTERCARD (5400611056942989)</option>
              <option value="5163103002982563|12|26|000|Yabancı Kart - MASTERCARD">Yabancı Kart - MASTERCARD (5163103002982563)</option>
              <option value="5486742060635314|12|26|000|Yabancı Kart - MASTERCARD Debit">Yabancı Kart - MASTERCARD Debit (5486742060635314)</option>
              <option value="9792004525458548|12|26|000|Yabancı Kart - TROY (3DS)">Yabancı Kart - TROY 3DS (9792004525458548)</option>
            </select>
          </div>

          <!-- Card Details -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
              <input type="text" name="cardNumber" id="cardNumber" value="4546711234567894" required 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">CVC</label>
              <input type="text" name="cvc" id="cvc" value="000" required 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Exp Month (MM)</label>
              <input type="text" name="expMonth" id="expMonth" value="12" required 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Exp Year (YYYY)</label>
              <input type="text" name="expYear" id="expYear" value="2026" required 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
          </div>

          <!-- GSM -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">GSM (5xxxxxxxxx)</label>
            <input type="text" name="gsm" value="5555555555" required 
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>

          <!-- Security Type -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Security Type</label>
            <div class="flex space-x-4">
              <label class="flex items-center">
                <input type="radio" name="securityType" value="NS" checked 
                       class="mr-2 text-blue-600 focus:ring-blue-500">
                <span class="text-sm text-gray-700">Non-Secure (NS)</span>
              </label>
              <label class="flex items-center">
                <input type="radio" name="securityType" value="3D" 
                       class="mr-2 text-blue-600 focus:ring-blue-500">
                <span class="text-sm text-gray-700">3D Secure (3D)</span>
              </label>
            </div>
            <p class="text-xs text-gray-500 mt-1">
              NS: Direct payment without 3D Secure | 3D: Redirect to bank's 3D Secure page
            </p>
          </div>

          <!-- Submit Button -->
          <button type="submit" 
                  class="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 font-medium">
            Process Payment
          </button>
        </form>

        <!-- Info Box -->
        <div class="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 class="text-sm font-medium text-blue-800 mb-2">Test Information</h3>
          <ul class="text-xs text-blue-700 space-y-1">
            <li>• Select a test card from the dropdown above</li>
            <li>• These are official ParamPOS test cards</li>
            <li>• NS mode: Direct payment simulation</li>
            <li>• 3D mode: 3D Secure simulation (redirects to bank page)</li>
            <li>• Order ID is automatically generated with timestamp</li>
          </ul>
        </div>
      </div>

      <script>
        function fillCardData() {
          const select = document.getElementById('cardSelect');
          const value = select.value;
          if (value) {
            const [cardNumber, expMonth, expYear, cvc, bankName] = value.split('|');
            document.getElementById('cardNumber').value = cardNumber;
            document.getElementById('expMonth').value = expMonth;
            document.getElementById('expYear').value = '20' + expYear;
            document.getElementById('cvc').value = cvc;
            
            // Auto-select security type based on card
            if (bankName.includes('3DS') || bankName.includes('TROY')) {
              document.querySelector('input[value="3D"]').checked = true;
            } else {
              document.querySelector('input[value="NS"]').checked = true;
            }
          }
        }
      </script>
    </body>
    </html>
  `);
});

// Handle payment initiation
app.post("/pay", async (req, res) => {
  try {
    console.log("Payment request received:", req.body);

    const {
      amount,
      orderId,
      cardHolder,
      cardNumber,
      expMonth,
      expYear,
      cvc,
      gsm,
      securityType,
    } = req.body;

    // Validate required fields
    if (
      !amount ||
      !orderId ||
      !cardHolder ||
      !cardNumber ||
      !expMonth ||
      !expYear ||
      !cvc ||
      !gsm
    ) {
      return res.status(400).send("Missing required fields");
    }

    // Validate environment variables
    if (
      !wsdlUrl ||
      !clientCode ||
      !clientUsername ||
      !clientPassword ||
      !guid
    ) {
      return res.status(500).send("Missing environment variables");
    }

    // For simplicity, assume no commission (rate=0), so Toplam_Tutar = Islem_Tutar
    // In production, call TP_Ozel_Oran_SK_Liste to get rate and calculate Toplam_Tutar
    const taksit = 1; // Single payment
    const islemTutar = parseFloat(amount).toFixed(2).replace(".", ",");
    const toplamTutar = islemTutar;

    // Calculate security string for hash
    const securityStr = `${clientCode}${guid}${taksit}${islemTutar}${toplamTutar}${orderId}${errorUrl}${successUrl}`;

    // Get Islem_Hash
    console.log("Calculating hash for security string:", securityStr);
    const islemHash = await calculateIslemHash(securityStr);
    console.log("Generated hash:", islemHash);

    if (!islemHash) {
      return res.status(500).send("Failed to generate hash");
    }

    // Create SOAP client
    console.log("Creating SOAP client for WSDL:", wsdlUrl);
    const client = await soap.createClientAsync(wsdlUrl);
    console.log("SOAP client created successfully");

    // Prepare arguments for Pos_Odeme
    const args = {
      G: {
        CLIENT_CODE: clientCode,
        CLIENT_USERNAME: clientUsername,
        CLIENT_PASSWORD: clientPassword,
      },
      GUID: guid,
      KK_Sahibi: cardHolder,
      KK_No: cardNumber,
      KK_SK_Ay: expMonth,
      KK_SK_Yil: expYear,
      KK_CVC: cvc,
      KK_Sahibi_GSM: gsm,
      Hata_URL: errorUrl,
      Basarili_URL: successUrl,
      Siparis_ID: orderId,
      Siparis_Aciklama: "Test Payment",
      Taksit: taksit,
      Islem_Tutar: islemTutar,
      Toplam_Tutar: toplamTutar,
      Islem_Hash: islemHash,
      Islem_Guvenlik_Tip: securityType || "NS", // Use form selection
      Islem_ID: orderId, // Optional, using orderId
      IPAdr: req.ip,
      Ref_URL: `http://localhost:${port}`,
      Data1: "",
      Data2: "",
      Data3: "",
      Data4: "",
      Data5: "",
      Data6: "",
      Data7: "",
      Data8: "",
      Data9: "",
      Data10: "",
    };

    // Call Pos_Odeme
    console.log("Calling Pos_Odeme with args:", JSON.stringify(args, null, 2));
    const result = await client.Pos_OdemeAsync(args);
    console.log("Pos_Odeme result:", JSON.stringify(result, null, 2));

    const response = result[0];
    console.log("Response:", JSON.stringify(response, null, 2));

    if (!response || !response.Pos_OdemeResult) {
      return res.status(500).send("No response from Pos_Odeme");
    }

    const posResult = response.Pos_OdemeResult;
    const sonuc = parseInt(posResult.Sonuc);
    console.log("Sonuc value:", sonuc);

    if (sonuc > 0) {
      const ucdUrl = posResult.UCD_URL;
      console.log("UCD_URL:", ucdUrl);

      if (ucdUrl === "NONSECURE") {
        // Handle NS success directly
        res.send(`
          <!DOCTYPE html>
          <html lang="tr">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Payment Successful (NS)</title>
            <script src="https://cdn.tailwindcss.com"></script>
          </head>
          <body class="bg-gray-100 min-h-screen py-8">
            <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
              <div class="text-center mb-8">
                <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                  <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <h1 class="text-3xl font-bold text-green-800 mb-2">Payment Successful!</h1>
                <p class="text-gray-600">Non-Secure payment processed successfully</p>
              </div>
              
              <div class="bg-green-50 border border-green-200 rounded-md p-6 mb-6">
                <h3 class="text-lg font-medium text-green-800 mb-4">Transaction Details</h3>
                <div class="space-y-3">
                  <div class="flex justify-between">
                    <span class="text-sm font-medium text-green-700">Payment Type:</span>
                    <span class="text-sm font-semibold text-green-900">Non-Secure (NS)</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm font-medium text-green-700">İşlem ID:</span>
                    <span class="text-sm font-semibold text-green-900">${posResult.Islem_ID}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm font-medium text-green-700">Sonuç:</span>
                    <span class="text-sm font-semibold text-green-900">${posResult.Sonuc_Str}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm font-medium text-green-700">Komisyon Oranı:</span>
                    <span class="text-sm font-semibold text-green-900">%${posResult.Komisyon_Oran}</span>
                  </div>
                </div>
              </div>
              
              <div class="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
                <h3 class="text-sm font-medium text-blue-800 mb-2">Non-Secure Payment</h3>
                <p class="text-xs text-blue-700">
                  This payment was processed without 3D Secure verification. 
                  The transaction was completed directly without redirecting to the bank's 3D Secure page.
                </p>
              </div>
              
              <div class="text-center">
                <a href="/" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200">
                  New Payment
                </a>
              </div>
            </div>
          </body>
          </html>
        `);
      } else {
        // Redirect to 3D URL
        res.redirect(ucdUrl);
      }
    } else {
      console.log("Payment failed. Sonuc_Str:", posResult.Sonuc_Str);
      res.send(`
        <!DOCTYPE html>
        <html lang="tr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Payment Failed</title>
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-100 min-h-screen py-8">
          <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
            <div class="text-center mb-8">
              <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </div>
              <h1 class="text-3xl font-bold text-red-800 mb-2">Payment Failed</h1>
              <p class="text-gray-600">Your payment could not be processed</p>
            </div>
            
            <div class="bg-red-50 border border-red-200 rounded-md p-6 mb-6">
              <h3 class="text-lg font-medium text-red-800 mb-4">Error Details</h3>
              <div class="space-y-3">
                <div>
                  <span class="text-sm font-medium text-red-700">Error Code:</span>
                  <p class="text-lg font-semibold text-red-900">${
                    posResult.Sonuc || "Unknown"
                  }</p>
                </div>
                <div>
                  <span class="text-sm font-medium text-red-700">Error Message:</span>
                  <p class="text-lg font-semibold text-red-900">${
                    posResult.Sonuc_Str || "Unknown error"
                  }</p>
                </div>
                ${
                  posResult.Banka_Sonuc_Kod
                    ? `
                <div>
                  <span class="text-sm font-medium text-red-700">Bank Result Code:</span>
                  <p class="text-lg font-semibold text-red-900">${posResult.Banka_Sonuc_Kod}</p>
                </div>
                `
                    : ""
                }
              </div>
            </div>
            
            <div class="text-center">
              <a href="/" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200">
                Try Again
              </a>
            </div>
          </div>
        </body>
        </html>
      `);
    }
  } catch (error) {
    console.error("Payment error:", error);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    res.status(500).send(`Internal error: ${error.message || "Unknown error"}`);
  }
});

// Success callback
app.post("/success", (req, res) => {
  const body = req.body;
  console.log("Success callback received:", JSON.stringify(body, null, 2));

  const sonuc = parseInt(body.TURKPOS_RETVAL_Sonuc);

  if (sonuc > 0) {
    // Verify hash
    // ParamPOS success callback hash formula
    const tutar = body.TURKPOS_RETVAL_Tahsilat_Tutari; // Use Tahsilat_Tutari instead of Odeme_Tutari
    const hashStr = `${clientCode}${guid}${body.TURKPOS_RETVAL_Dekont_ID}${tutar}${body.TURKPOS_RETVAL_Siparis_ID}${body.TURKPOS_RETVAL_Islem_ID}`;

    const shasum = crypto.createHash("sha1");
    shasum.update(hashStr, "utf8");
    const calculatedHash = shasum.digest("base64");

    console.log("Hash verification - String:", hashStr);
    console.log("Hash verification - Expected:", body.TURKPOS_RETVAL_Hash);
    console.log("Hash verification - Calculated:", calculatedHash);

    if (calculatedHash === body.TURKPOS_RETVAL_Hash) {
      res.send(`
        <!DOCTYPE html>
        <html lang="tr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Payment Successful</title>
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-100 min-h-screen py-8">
          <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
            <div class="text-center mb-8">
              <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h1 class="text-3xl font-bold text-green-800 mb-2">Payment Successful!</h1>
              <p class="text-gray-600">Your payment has been processed successfully</p>
            </div>
            
            <div class="bg-green-50 border border-green-200 rounded-md p-6 mb-6">
              <h3 class="text-lg font-medium text-green-800 mb-4">Transaction Details</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span class="text-sm font-medium text-green-700">Dekont ID:</span>
                  <p class="text-lg font-semibold text-green-900">${body.TURKPOS_RETVAL_Dekont_ID}</p>
                </div>
                <div>
                  <span class="text-sm font-medium text-green-700">İşlem ID:</span>
                  <p class="text-lg font-semibold text-green-900">${body.TURKPOS_RETVAL_Islem_ID}</p>
                </div>
                <div>
                  <span class="text-sm font-medium text-green-700">Sipariş ID:</span>
                  <p class="text-lg font-semibold text-green-900">${body.TURKPOS_RETVAL_Siparis_ID}</p>
                </div>
                <div>
                  <span class="text-sm font-medium text-green-700">Tutar:</span>
                  <p class="text-lg font-semibold text-green-900">${body.TURKPOS_RETVAL_Odeme_Tutari} TL</p>
                </div>
              </div>
            </div>
            
            <div class="text-center">
              <a href="/" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200">
                New Payment
              </a>
            </div>
          </div>
        </body>
        </html>
      `);
    } else {
      res.send(`
        <!DOCTYPE html>
        <html lang="tr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Hash Mismatch</title>
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-100 min-h-screen py-8">
          <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
            <div class="text-center mb-8">
              <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </div>
              <h1 class="text-3xl font-bold text-red-800 mb-2">Hash Mismatch</h1>
              <p class="text-gray-600">Hash verification failed - invalid response</p>
            </div>
            
            <div class="bg-red-50 border border-red-200 rounded-md p-6 mb-6">
              <h3 class="text-lg font-medium text-red-800 mb-4">Response Data</h3>
              <pre class="text-xs text-red-700 bg-red-100 p-4 rounded overflow-auto">${JSON.stringify(
                body,
                null,
                2
              )}</pre>
            </div>
            
            <div class="text-center">
              <a href="/" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200">
                Try Again
              </a>
            </div>
          </div>
        </body>
        </html>
      `);
    }
  } else {
    res.send(`
      <h2>Payment Failed</h2>
      <p><strong>Error:</strong> ${body.TURKPOS_RETVAL_Sonuc_Str}</p>
      <pre>${JSON.stringify(body, null, 2)}</pre>
      <a href="/">Try Again</a>
    `);
  }
});

// Error callback
app.post("/error", (req, res) => {
  const body = req.body;
  console.log("Error callback received:", JSON.stringify(body, null, 2));

  const errorMessage = body.TURKPOS_RETVAL_Sonuc_Str || "Undefined Error Code";
  const errorCode = body.TURKPOS_RETVAL_Sonuc || "Unknown";

  res.send(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Error</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 min-h-screen py-8">
      <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div class="text-center mb-8">
          <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-red-800 mb-2">Payment Error</h1>
          <p class="text-gray-600">Your payment could not be processed</p>
        </div>
        
        <div class="bg-red-50 border border-red-200 rounded-md p-6 mb-6">
          <h3 class="text-lg font-medium text-red-800 mb-4">Error Details</h3>
          <div class="space-y-3">
            <div>
              <span class="text-sm font-medium text-red-700">Error Code:</span>
              <p class="text-lg font-semibold text-red-900">${errorCode}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-red-700">Error Message:</span>
              <p class="text-lg font-semibold text-red-900">${errorMessage}</p>
            </div>
          </div>
        </div>
        
        <div class="bg-gray-50 border border-gray-200 rounded-md p-6 mb-6">
          <h3 class="text-lg font-medium text-gray-800 mb-4">Full Response</h3>
          <pre class="text-xs text-gray-700 bg-gray-100 p-4 rounded overflow-auto">${JSON.stringify(
            body,
            null,
            2
          )}</pre>
        </div>
        
        <div class="text-center">
          <a href="/" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200">
            Try Again
          </a>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log(`App running on http://localhost:${port}`);
});
