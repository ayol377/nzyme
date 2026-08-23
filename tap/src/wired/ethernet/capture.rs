use std::sync::{Arc, Mutex};
use chrono::Utc;
use log::{debug, error, info};
use pcap::Device;

use crate::{
    messagebus::bus::Bus,
    metrics::Metrics
};
use crate::wired::packets::EthernetData;

pub struct Capture {
    pub metrics: Arc<Mutex<Metrics>>,
    pub bus: Arc<Bus>,
    pub capture_vlan_tagged: bool
}

impl Capture<> {

    #[allow(clippy::cast_possible_truncation)]
    pub fn run(&mut self, device_name: &str) {
        info!("Starting ethernet capture on [{}].", &device_name);

        let device = match pcap::Capture::from_device(device_name) {
            Ok(device) => {
                device
                    .immediate_mode(true)
                    .promisc(true)
            },
            Err(e) => {
                error!("Could not get PCAP device handle on [{}]: {}", &device_name, e);
                return;
            }
        };

        let mut handle = match device.open() {
            Ok(handle) => handle,
            Err(e) => {
                error!("Could not get PCAP capture handle on [{}]: {}", &device_name, e);
                return;
            }
        };

        if let Err(e) = handle.set_datalink(pcap::Linktype::ETHERNET) {
            error!("Could not set datalink type on [{}]: {}", &device_name, e);
            return;
        }

        /*
         * `vlan` is a stateful keyword in BPF: it matches a tagged frame and
         * shifts every offset after it past the tag, so the same protocol test
         * has to be written twice — once for untagged frames and once inside
         * the `vlan` clause. Written as a single test it would only ever match
         * one of the two.
         */
        let filter = if self.capture_vlan_tagged {
            "ether proto (\\arp or \\ip or \\ip6) \
             or (vlan and ether proto (\\arp or \\ip or \\ip6))"
        } else {
            "ether proto (\\arp or \\ip or \\ip6)"
        };

        if let Err(e) = handle.filter(filter, true) {
            error!("Could not set filter on [{}]: {}", &device_name, e);
            return;
        }

        let stats = handle.stats();

        loop {
            let packet = match handle.next_packet() {
                Ok(packet) => packet,
                Err(e) => {
                    debug!("Ethernet capture exception: {}", e);
                    continue;
                }
            };

            let len = packet.data.len();

            match self.metrics.lock() {
                Ok(mut metrics) => {
                    match stats {
                        Ok(stats) => {
                            metrics.increment_processed_bytes_total(len as u32);
                            metrics.update_capture(device_name, true, stats.dropped, stats.if_dropped, true);
                        },
                        Err(ref e) => {
                            error!("Could not fetch handle stats for capture [{}] metrics update: {}", device_name, e);
                        }
                    }
                },
                Err(e) => error!("Could not acquire metrics mutex: {}", e)
            }

            if packet.len() < 15 {
                debug!("Packet too small. Wouldn't even fit Ethernet header. Skipping.");
                continue;
            }
            
            let data = EthernetData {
                data: packet.data.to_vec(),
                timestamp: Utc::now()
            };

            // Write to Ethernet broker pipeline.
            match self.bus.ethernet_broker.sender.lock() {
                Ok(mut sender) => { sender.send_packet(Arc::new(data), len as u32) },
                Err(e) => error!("Could not aquire ethernet broker channel mutex: {}", e)
            }
        }
    }

}