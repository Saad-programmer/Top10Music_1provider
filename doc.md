docker build -t top10-music .
docker run -d --name top10-music -p 3000:3000 --restart unless-stopped top10-music



docker rm -f top10-music
docker build -t top10-music .
docker run -d --name top10-music -p 3000:3000 --restart unless-stopped top10-music


docker stop top10-music
docker start top10-music
docker rm -f top10-music