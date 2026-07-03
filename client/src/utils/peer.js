import { Peer } from 'peerjs';

/**
 * Initializes a new PeerJS instance.
 * Connects to the public PeerJS cloud server by default.
 * Returns a Promise that resolves to the Peer object when open.
 */
export function initPeer() {
  return new Promise((resolve, reject) => {
    // Connect to PeerJS public cloud server
    const peer = new Peer(undefined, {
      host: '0.peerjs.com',
      port: 443,
      secure: true,
      debug: 1 // Only print errors/warnings in console
    });

    peer.on('open', (id) => {
      console.log('PeerJS connection opened. My Peer ID is:', id);
      resolve(peer);
    });

    peer.on('error', (err) => {
      console.error('PeerJS error:', err);
      reject(err);
    });
  });
}
