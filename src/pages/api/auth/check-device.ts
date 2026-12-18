import type { APIRoute } from 'astro';
import { getDeviceInfo, isDeviceAuthorized } from '../../../lib/device-auth';

export const GET: APIRoute = async ({ request }) => {
  try {
    const deviceInfo = getDeviceInfo(request);
    const isAuthorized = isDeviceAuthorized(request);

    return new Response(JSON.stringify({
      success: true,
      authorized: isAuthorized,
      deviceInfo,
      message: isAuthorized ? 'Device authorized' : 'Device not authorized'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.json();
    const { action } = data;

    if (action === 'register') {
      // Returns this device's info so it can be added to the env config.
      return new Response(JSON.stringify({
        success: true,
        message: 'Device registration info generated',
        deviceInfo: getDeviceInfo(request),
        instructions: 'Add this device info to the AUTHORIZED_DEVICE_* environment variables'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: false,
      error: 'Invalid action'
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
