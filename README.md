<h1 align="center">FBK Dataspace Marketplace based on Ocean</h1>

See the original documentation of the marketplace [here](https://github.com/oceanprotocol/market).

## Overview

The structure and instruction of the marketplace deployment is the following

- Updating the marketplace with the latest version
- Modifying the User Interface of the marketplace according the requirements
- Preparing the docker image of the marketplace to be used for the deployment
- Deploying the image and necessary services on kubernetes (see the documentation inside _deploy_on_kubernetes_ directory)

## Updating marketplace to latest version

> NOTE FOR INITIALIZING: make a directory, clone https://github.com/deltaDAO/mvg-portal.git, cd repo, git remote remove origin, git remote add origin _your repo_, git fetch upstream and git push -u origin main

Add main branch of marketplace as upstream

```
git remote add upstream https://github.com/deltaDAO/mvg-portal.git
```

Check the remote branch and fetch

```
git remote -v
git fetch upstream
```

Check the state and merge upstream into current branch

```
git status
git merge upstream/main origin/fbk
```

Resolve any conflicts\*, then add and push to current remote branch

> NOTE: Conflicts\* should be any changes made in the custom UI of the marketplace, you should keep the customized version.

Then commit and push the latest changes

```
git commit -m 'latest updates'
git push
```

## Modifying the UI

This provides an overview of the project structure, and points out specific changes to various components to modify the UI to your own.

#### Images

- **Folder**: `src/@images/`
  - **Description**: Upload logos as SVG files. This folder is also used for uploading any images used on the index page.

#### Logos

- **File**: `src/components/shared/atoms/logo/index.ts`
  - **Description**: Edit this file to update the logos' paths.

#### Styles

- **File**: `src/stylesGlobal/_colors.css`
  - **Description**: Edit this file to change the global color styles.
- **File**: `src/stylesGlobal/_variables`
  - **Description**: Add custom color variables in this file.

#### Headers and Footers

- **Folder**: `src/components/header`
  - **Description**: Edit this folder to make changes to the headers.
  - `src/components/header/Menu.modules.css`
- **Folder**: `src/components/footer`
  - **Description**: Edit this folder to make changes to the footers.
  - `src/components/footer/Footer.tsx`

#### Buttons

- **File**: `src/components/@shared/atoms/Button/index.module.css`
  - **Description**: Change the button color to TEF by editing this file.

#### Favicon

- **File**: `public/favicon.ico`
  - **Description**: Change the favicon of the page by replacing this file.

#### Main Page Content

- **File**: `content/site.json`
  - **Description**: Edit this file to change the main page content, including the main menu and title and links to Ecosystem

- **File**: `src/components/@shared/Page/PageHeader.tsx`
  - **Description**: Edit this for the title section of the main page

#### Public Images

- **Folder**: `public/images/`
  - **Description**: Contains images for the project.

#### Home Page Content

- **File**: `content/pages/home/content.json`
  - **Description**: Edit this file to change the body content of the index page.

#### Home Page Components

- **File**: `src/components/Home/index.tsx`
  - **Description**: This is the home page, arrange the index page by editing this file. You can configure the widgets to be displayed on the front. Recommended to avoid the ones that feature specific assets and use the ones showing the most recent and most sold.
- **File**: `src/components/Home/contents/index.tsx`
  - **Description**: Disable one button on the index page by editing this file.

#### Catalogue Components

- **File**: `src/@utils/aquarius/index.ts`
  - **Description**: : In this file, default tags filtering is defined. Use "agrifoodtef" in addition to other DSI. So to implement it like this for AFT's portal: getFilterTerm('metadata.tags.keyword', ['agrospai', 'agrifoodtef'])

#### Address Configuration

- **File**: `address.config.js`
  - **Description**: Contains services shown on the index page. Recommended: removing all assets from the "featured" field to avoid potential issues if we need to change them. Maybe later, with the clear scenarios and corresponding assets to highlight.

- **File**: `chains.config.js`
  - **Description**: Configuring default provider file.
    Or reproduce the changes for that file in this commit: https://github.com/AgrospAI/mvg-portal/commit/f7b728e5e73b14d7c9d96358fde28c7647633bf3#diff-9a9df2dc1969f3ef411ae09805ec8b5dc1b30e77b2472657eacc30989b9a0991

#### NPM Commands

- **File**: `Package.json`
  - **Description**: Contains npm commands for running the application.

#### Contact information

- **File**: `content/pages/imprint.md`
  - **Description**: Change legal and contact information page directed from the footer.

## Creating a Docker image

Check the Dockerfile is present, otherwise create

```
FROM node:22
WORKDIR /app
ENV HUSKY=0
COPY package*.json ./
RUN npm install npm@latest
COPY . .
CMD ["npm", "start"]
```

Create .dockerignore file

```
node_modules
npm-debug.log
Dockerfile
.dockerignore
.git
.gitignore
.env
```

Build the docker image

```
docker build -t "image repo and name" .
```

<!--
docker build -t digitaljazz/fbkds-marketplace:importer .
-->

Test run the docker image

```
docker run -dt -p 8000:8000 "image repo and name"
```

<!--
docker run -dt -p 8000:8000 digitaljazz/fbkds-marketplace:importer
-->

Upload the image to the repository, and use it for the kubernetes deployment

```
Use the image repo command or use GUI for your convenience
```

## Deploying the image on Kubernetes

Go to _deploy_on_kubernetes_ directory, and follow the instruction.

## 🏛 License

```text
Copyright 2023 Ocean Protocol Foundation Ltd.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

   http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
