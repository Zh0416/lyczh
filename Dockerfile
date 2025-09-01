# 使用轻量级的 Nginx 镜像
FROM nginx:alpine
# 将构建好的静态文件复制到 Nginx 的默认服务目录
COPY dist/ /usr/share/nginx/html/
# 暴露容器的 80 端口
EXPOSE 80
# 启动 Nginx 并不以守护进程运行，以便在容器中前台运行
CMD ["nginx", "-g", "daemon off;"]