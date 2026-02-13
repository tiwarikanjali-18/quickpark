// components/ParkingPassPage.jsx
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download } from 'lucide-react';
import QRCode from 'react-qr-code';

const ParkingPassPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100">
        <div className="text-center p-8 bg-white rounded-2xl shadow-xl">
          <p className="text-red-600 font-semibold">No booking data found</p>
          <button
            onClick={() => navigate('/booking')}
            className="mt-4 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            Go to Booking
          </button>
        </div>
      </div>
    );
  }

  const { booking, payment } = state;

  const qrData = JSON.stringify({
    bookingId: booking._id,
    paymentId: payment?.paymentId || 'N/A',
    vehicleType: booking.vehicleType,
    location: booking.location,
    date: booking.date,
    timeFrom: booking.timeFrom,
    timeTo: booking.timeTo,
    timestamp: Date.now()
  });

  //  Download QR Code Function
  const downloadQRCode = () => {
    const svg = document.getElementById('parking-qr-code');
    if (!svg) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svg);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 300;
    canvas.height = 300;

    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      const imgURI = canvas.toDataURL('image/png');
      
      const downloadLink = document.createElement('a');
      downloadLink.href = imgURI;
      downloadLink.download = `parking-pass-${booking.date}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };

    img.src = url;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 py-8 px-6">
      {/* Header */}
      <div className="max-w-md mx-auto mb-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Bill</span>
        </motion.button>
      </div>

      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-8 text-center"
        >
          {/* Title */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-indigo-800 mb-2">
              Digital Parking Pass
            </h1>
            <p className="text-gray-600">
              Show this QR code at the parking entrance
            </p>
          </div>

          {/* Large QR Code */}
          <div className="flex justify-center mb-6">
            <div className="p-6 bg-white rounded-2xl shadow-lg border-4 border-dashed border-indigo-200">
              <QRCode 
                id="parking-qr-code"
                value={qrData} 
                size={280}
                bgColor="#ffffff"
                fgColor="#000000"
              />
            </div>
          </div>

          {/* Booking Details */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-6 mb-6 text-left border border-indigo-200">
            <h3 className="font-bold text-indigo-800 mb-4 text-center">Booking Details</h3>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Location:</span>
                <span className="font-semibold text-indigo-700">{booking.location}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Vehicle:</span>
                <span className="font-semibold text-indigo-700">{booking.vehicleType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Date:</span>
                <span className="font-semibold text-indigo-700">{booking.date}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Time:</span>
                <span className="font-semibold text-indigo-700">{booking.timeFrom} - {booking.timeTo}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Duration:</span>
                <span className="font-semibold text-indigo-700">{booking.duration} hours</span>
              </div>
            </div>
          </div>

          {/* Download Button - Single Action */}
          <motion.button
            onClick={downloadQRCode}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white py-4 rounded-xl font-semibold transition flex items-center justify-center gap-3 shadow-lg"
          >
            <Download className="w-5 h-5" />
            Download QR Code
          </motion.button>

          <p className="text-xs text-gray-500 mt-4">
            Valid for {booking.date} • {booking.timeFrom} - {booking.timeTo}
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default ParkingPassPage;
