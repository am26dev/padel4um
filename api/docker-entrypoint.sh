#!/bin/sh
set -e

if [ ! -f /var/www/html/config.php ]; then
  cat > /var/www/html/config.php <<EOF
<?php
return [
  'base'         => '${VENDUS_BASE:-https://www.vendus.co.ao/ws/v1.1}',
  'api_key'      => '${VENDUS_API_KEY}',
  'register_id'  => ${VENDUS_REGISTER_ID:-null},
  'document_type'=> '${VENDUS_DOCUMENT_TYPE:-FR}',
  'allow_origin' => '${VENDUS_ALLOW_ORIGIN:-https://www.padel4um.ao}',
];
EOF
  echo "config.php generated from environment variables."
fi

exec "$@"
