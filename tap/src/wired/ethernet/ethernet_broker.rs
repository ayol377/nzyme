use std::panic::catch_unwind;
use std::{sync::Arc, thread};

use log::{debug, error, info, warn};
use byteorder::{BigEndian, ByteOrder};
use crate::wired::packets::EthernetData;
use crate::messagebus::bus::Bus;
use crate::{to_pipeline, tracemark};
use crate::helpers::network::to_mac_address_string;
use crate::wired::packets::EthernetPacket;
use crate::messagebus::channel_names::WiredChannelName;
use crate::protocols::parsers::{arp_parser, ipv4_parser, ipv6_parser};
use crate::protocols::tools::ip_tools::route_ip_packet;
use crate::wired::types::{find_ethertype, EtherType};

pub struct EthernetBroker {
    num_threads: usize,
    bus: Arc<Bus>
}

impl EthernetBroker {

    pub fn new(bus: Arc<Bus>, num_threads: usize) -> Self {
        Self {
            num_threads,
            bus
        }
    }

    pub fn run(&mut self) {
        for num in 0..self.num_threads {
            info!("Installing ethernet broker thread <{}>.", num);
           
            let receiver = self.bus.ethernet_broker.receiver.clone();
            let bus = self.bus.clone();
            thread::spawn(move || {
                for packet in receiver.iter() {
                    let handler_result = catch_unwind(|| {
                        Self::handle(&packet, &bus)
                    });

                    if handler_result.is_err() {
                        error!("Unexpected error in packet handling. Skipping.");
                    }
                }
            });
        }
    }

    #[allow(clippy::cast_possible_truncation)]
    fn handle(data: &Arc<EthernetData>, bus: &Arc<Bus>) {
        if data.data.len() < 14 {
            tracemark!("Ethernet data too short.");
            return;
        }

        let packet_type = BigEndian::read_u16(&data.data[12..14]);
        let len = data.data.len();

        /*
         * If this is 802.1Q ("VLAN"), we have to parse the extra data, move the cursor ahead of it
         * and then overwrite the packet type with the original packet type to continue parsing.
         */
        let (packet_type, data_cursor, vlan_id) = if packet_type == 0x8100 {
            if data.data.len() < 18 {
                tracemark!("802.1Q data too short.");
                return;
            }

            /*
             * The TCI is priority (3 bits), DEI (1 bit) and the VLAN ID (12
             * bits). Only the ID is kept: it is carried as an attribute of the
             * frame and never becomes part of a session key, because the
             * session key is a join key across tables and adding a dimension
             * to it would silently break every one of those joins.
             */
            let vlan_id = BigEndian::read_u16(&data.data[14..16]) & 0x0fff;

            (BigEndian::read_u16(&data.data[16..18]), 18, Some(vlan_id))
        } else {
            // Not 802.1Q, leave unchanged.
            (packet_type, 14, None)
        };

        if data.data.len() < data_cursor {
            tracemark!("Ethernet data too short.");
            return;
        }

        let packet = Arc::new(EthernetPacket {
            destination_mac: to_mac_address_string(&data.data[0..6]),
            source_mac: to_mac_address_string(&data.data[6..12]),
            data: data.data[data_cursor..].to_vec(),
            packet_type: find_ethertype(packet_type),
            vlan_id,
            size: len as u32,
            timestamp: data.timestamp
        });

        if packet.packet_type == EtherType::IPv4 {
            let ipv4 = match ipv4_parser::parse_from_ethernet(&packet) {
                Ok(x) => x,
                Err(err) => {
                    warn!("Could not parse IPv4 packet: {}", err);
                    return;
                }
            };

            route_ip_packet(ipv4, bus);
        } else if packet.packet_type == EtherType::IPv6 {
            let ipv6 = match ipv6_parser::parse_from_ethernet(&packet) {
                Ok(x) => x,
                Err(err) => {
                    debug!("Could not parse IPv6 packet: {}", err);
                    return;
                }
            };

            route_ip_packet(ipv6, bus);
        } else if packet.packet_type == EtherType::Arp {
            match arp_parser::parse(&packet) {
                Ok(packet) => {
                    let size = packet.size;
                    to_pipeline!(
                        WiredChannelName::ArpPipeline,
                        bus.arp_pipeline.sender,
                        Arc::new(packet),
                        size
                    );
                },
                Err(e) => { warn!("Could not parse ARP packet: {}", e) }
            };
        } else {
            debug!("Unknown packet type {}", packet_type)
        }
    }

}
