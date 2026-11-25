import { useState } from "react";
import { AppBar, Box, IconButton, Toolbar, Typography } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SideBar from "./SideBar";

/**
 * Estrutura padrão de página: AppBar + SideBar + área de conteúdo,
 * já com o espaçamento correto pro menu lateral (fixo) não sobrepor o
 * conteúdo. Substitui a cópia manual dessa estrutura que existia em
 * cada página.
 *
 * - embedded: quando true, renderiza só `children`, sem AppBar/SideBar
 *   (usado quando a página aparece dentro de outro fluxo, ex. um wizard).
 * - contentSx: mescla estilos extras (ou sobrescreve) na Box principal.
 * - children pode ser um nó normal, ou uma função `({ drawerOpen, toggleDrawer }) => node`
 *   para páginas que precisam de um botão próprio (ex. "Filtro") que também
 *   abre/fecha o mesmo menu lateral.
 */
const PageLayout = ({ title, embedded = false, contentSx = {}, children }) => {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const toggleDrawer = () => setDrawerOpen((prev) => !prev);

  const content =
    typeof children === "function"
      ? children({ drawerOpen, toggleDrawer })
      : children;

  if (embedded) {
    return <>{content}</>;
  }

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        sx={{ bgcolor: "#4CAF50", zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={toggleDrawer}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {title}
          </Typography>
        </Toolbar>
      </AppBar>

      <SideBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 4, ...contentSx }}>
        <Toolbar />
        {content}
      </Box>
    </Box>
  );
};

export default PageLayout;
