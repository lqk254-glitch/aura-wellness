#!/usr/bin/ruby
require 'socket'
require 'uri'

PORT = (ENV['PORT'] || 8080).to_i
ROOT = File.expand_path(__dir__)

MIME = {
  '.html' => 'text/html; charset=utf-8',
  '.css'  => 'text/css; charset=utf-8',
  '.js'   => 'application/javascript; charset=utf-8',
  '.json' => 'application/manifest+json; charset=utf-8',
  '.svg'  => 'image/svg+xml',
  '.png'  => 'image/png',
  '.jpg'  => 'image/jpeg',
  '.ico'  => 'image/x-icon'
}

def local_ip
  Socket.ip_address_list.detect { |a| a.ipv4? && !a.ipv4_loopback? }&.ip_address || '127.0.0.1'
rescue
  '127.0.0.1'
end

server = TCPServer.new('0.0.0.0', PORT)
ip = local_ip
puts "=========================================="
puts "  Aura PWA Server running!"
puts "  Mac:    http://localhost:#{PORT}"
puts "  iPhone: http://#{ip}:#{PORT}"
puts "  (Open on iPhone Safari -> Share -> Add to Home Screen)"
puts "  Press Ctrl+C to stop."
puts "=========================================="
$stdout.flush

trap('INT') { exit 0 }
trap('TERM') { exit 0 }

loop do
  client = server.accept
  Thread.new(client) do |sock|
    begin
      request_line = sock.gets
      next unless request_line
      method, raw_path, = request_line.split(' ')
      while (line = sock.gets) && line != "\r\n"; end

      path = URI.decode_www_form_component(raw_path.split('?').first)
      path = '/index.html' if path == '/'
      clean = File.expand_path(File.join(ROOT, path))

      if clean.start_with?(ROOT) && File.file?(clean)
        body = File.binread(clean)
        ext = File.extname(clean).downcase
        ctype = MIME[ext] || 'application/octet-stream'
        sock.print "HTTP/1.1 200 OK\r\n" \
                   "Content-Type: #{ctype}\r\n" \
                   "Content-Length: #{body.bytesize}\r\n" \
                   "Cache-Control: no-cache\r\n" \
                   "Connection: close\r\n\r\n"
        sock.write(body) unless method == 'HEAD'
      else
        msg = 'Not Found'
        sock.print "HTTP/1.1 404 Not Found\r\nContent-Length: #{msg.bytesize}\r\nConnection: close\r\n\r\n#{msg}"
      end
    rescue => _e
    ensure
      sock.close rescue nil
    end
  end
end
