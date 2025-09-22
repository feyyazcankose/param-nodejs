# ParamPOS Payment Integration

A Node.js Express application for integrating with ParamPOS payment gateway. This project provides a complete payment processing solution with both Non-Secure (NS) and 3D Secure payment methods.

## Features

- 🏦 **ParamPOS Integration**: Full integration with ParamPOS SOAP API
- 💳 **Multiple Payment Methods**: Support for both NS and 3D Secure payments
- 🎨 **Modern UI**: Beautiful, responsive interface built with Tailwind CSS
- 🔒 **Security**: SHA1 hash verification for secure transactions
- 🧪 **Test Environment**: Pre-configured test cards for development
- 📱 **Mobile Friendly**: Responsive design that works on all devices

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- ParamPOS merchant account credentials

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd param-nodejs
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file:

```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:

```env
# Application Configuration
APP_PORT=3000

# ParamPOS Configuration
PARAM_WSDLURL=https://test-dmz.param.com.tr:4443/turkpos.wsdl
PARAM_CLIENTCODE=your_client_code
PARAM_CLIENTUSERNAME=your_username
PARAM_CLIENTPASSWORD=your_password
PARAM_GUID=your_guid

# URL Paths
PARAM_SUCCESS_URL_PATH=success
PARAM_ERROR_URL_PATH=error
```

## Usage

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The application will be available at `http://localhost:3000`

## API Endpoints

### GET /

- **Description**: Payment form interface
- **Response**: HTML form for payment processing

### POST /pay

- **Description**: Process payment
- **Body Parameters**:
  - `amount`: Payment amount (TL)
  - `orderId`: Unique order identifier
  - `cardHolder`: Card holder name
  - `cardNumber`: Card number
  - `expMonth`: Expiry month (MM)
  - `expYear`: Expiry year (YYYY)
  - `cvc`: Card verification code
  - `gsm`: Phone number (5xxxxxxxxx)
  - `securityType`: Payment type (NS or 3D)

### POST /success

- **Description**: Success callback from ParamPOS
- **Usage**: Handles successful payment returns

### POST /error

- **Description**: Error callback from ParamPOS
- **Usage**: Handles failed payment returns

## Test Cards

The application includes pre-configured test cards for various Turkish banks:

### Visa Cards

- **Ziraat Bankası**: 4546711234567894
- **Halk Bankası**: 4531444531442283
- **İş Bankası**: 4508034508034509
- **QNB Finansbank**: 4400664070419701
- **Yapı Kredi**: 4506349043174632

### Mastercard

- **Akbank**: 5571135571135575
- **Halk Bankası**: 5818775818772285
- **İş Bankası**: 5406675406675403
- **DenizBank**: 5200190009721495
- **Vakıf Bank**: 5421190122090656

### TROY Cards (3D Secure)

- **İş Bankası**: 6501738564461396
- **Yabancı Kart**: 9792004525458548

## Payment Flow

### Non-Secure (NS) Payment

1. User fills payment form
2. Application calculates security hash
3. Calls ParamPOS `Pos_Odeme` API
4. If successful, displays success page directly

### 3D Secure Payment

1. User fills payment form
2. Application calculates security hash
3. Calls ParamPOS `Pos_Odeme` API
4. Redirects user to bank's 3D Secure page
5. Bank processes authentication
6. Returns to success/error callback URLs

## Security Features

- **Hash Verification**: SHA1 hash calculation for transaction security
- **Environment Variables**: Sensitive data stored in environment variables
- **Input Validation**: All form inputs are validated
- **Error Handling**: Comprehensive error handling and logging

## Project Structure

```
param-nodejs/
├── index.js              # Main application file
├── package.json          # Dependencies and scripts
├── .env.example          # Environment variables template
├── README.md             # This file
└── node_modules/         # Dependencies
```

## Dependencies

- **express**: Web framework
- **body-parser**: Request body parsing
- **soap**: SOAP client for ParamPOS API
- **dotenv**: Environment variable management
- **crypto**: Built-in Node.js crypto module for hash calculation

## Development Dependencies

- **nodemon**: Auto-restart development server

## Configuration

### Environment Variables

| Variable                 | Description           | Required           |
| ------------------------ | --------------------- | ------------------ |
| `APP_PORT`               | Application port      | No (default: 3000) |
| `PARAM_WSDLURL`          | ParamPOS WSDL URL     | Yes                |
| `PARAM_CLIENTCODE`       | ParamPOS client code  | Yes                |
| `PARAM_CLIENTUSERNAME`   | ParamPOS username     | Yes                |
| `PARAM_CLIENTPASSWORD`   | ParamPOS password     | Yes                |
| `PARAM_GUID`             | ParamPOS GUID         | Yes                |
| `PARAM_SUCCESS_URL_PATH` | Success callback path | Yes                |
| `PARAM_ERROR_URL_PATH`   | Error callback path   | Yes                |

## Error Handling

The application includes comprehensive error handling:

- **Validation Errors**: Missing required fields
- **Configuration Errors**: Missing environment variables
- **API Errors**: ParamPOS API failures
- **Hash Verification**: Security hash mismatches
- **Network Errors**: Connection issues

## Logging

The application logs important events:

- Payment requests
- Hash calculations
- SOAP API calls
- Success/error callbacks
- Error details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC License

## Support

For issues and questions:

- Check the logs for detailed error information
- Verify environment variables are correctly set
- Ensure ParamPOS credentials are valid
- Test with provided test cards first

## Changelog

### v1.0.0

- Initial release
- ParamPOS integration
- NS and 3D Secure support
- Modern UI with Tailwind CSS
- Comprehensive test card support
