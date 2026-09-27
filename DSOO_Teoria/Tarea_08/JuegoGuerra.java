import javax.swing.JOptionPane;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;

class Guerrero {
    private String reino;
    private String tipo;
    private int nivelVida;

    public Guerrero(String reino) {
        this.reino = reino;
        generarTipoYVida();
    }

    private void generarTipoYVida() {
        int randTipo = (int)(Math.random() * 3); 
        if (randTipo == 0) {
            this.tipo = "Arquero";
            this.nivelVida = (int)(Math.random() * 3) + 3; 
        } else if (randTipo == 1) {
            this.tipo = "Espadachín";
            this.nivelVida = (int)(Math.random() * 3) + 5; 
        } else {
            this.tipo = "Caballero";
            this.nivelVida = (int)(Math.random() * 3) + 7; 
        }
    }

    public int getNivelVida() { return nivelVida; }
    public String getTipo() { return tipo; }
    public String getReino() { return reino; }
}

public class JuegoGuerra {
    public static void main(String[] args) {
        boolean jugar = true;

        while (jugar) {
            
            String reino1 = JOptionPane.showInputDialog("Ingrese el nombre del Reino 1:");
            String reino2 = JOptionPane.showInputDialog("Ingrese el nombre del Reino 2:");
            
            if(reino1 == null || reino2 == null) break; 

            int numBatallas = (int)(Math.random() * 16) + 5; 
            int victoriasR1 = 0;
            int victoriasR2 = 0;
            
            StringBuilder logBatallas = new StringBuilder();
            logBatallas.append("¡INICIA LA GUERRA ENTRE ").append(reino1).append(" Y ").append(reino2).append("!\n");
            logBatallas.append("Se librarán ").append(numBatallas).append(" batallas.\n\n");

            for (int i = 1; i <= numBatallas; i++) {
                Guerrero g1 = new Guerrero(reino1);
                Guerrero g2 = new Guerrero(reino2);

                int vida1 = g1.getNivelVida();
                int vida2 = g2.getNivelVida();
                int sumaVidas = vida1 + vida2;

                double probabilidadG1 = (double) vida1 / sumaVidas;
                double suerte = Math.random();

                String ganadorBatalla;
                if (suerte <= probabilidadG1) {
                    ganadorBatalla = reino1;
                    victoriasR1++;
                } else {
                    ganadorBatalla = reino2;
                    victoriasR2++;
                }

                logBatallas.append("Batalla ").append(i).append(": \n")
                           .append("  [").append(reino1).append("] ").append(g1.getTipo()).append(" (Vida: ").append(vida1).append(") VS \n")
                           .append("  [").append(reino2).append("] ").append(g2.getTipo()).append(" (Vida: ").append(vida2).append(")\n")
                           .append("  -> GANA: ").append(ganadorBatalla).append("\n\n");
            }

            logBatallas.append("--- RESULTADO FINAL ---\n");
            logBatallas.append(reino1).append(": ").append(victoriasR1).append(" victorias.\n");
            logBatallas.append(reino2).append(": ").append(victoriasR2).append(" victorias.\n");
            
            if (victoriasR1 > victoriasR2) {
                logBatallas.append("¡EL REINO ").append(reino1).append(" HA GANADO LA GUERRA!");
            } else if (victoriasR2 > victoriasR1) {
                logBatallas.append("¡EL REINO ").append(reino2).append(" HA GANADO LA GUERRA!");
            } else {
                logBatallas.append("¡LA GUERRA HA TERMINADO EN EMPATE!");
            }

            JTextArea textArea = new JTextArea(logBatallas.toString());
            textArea.setEditable(false);
            JScrollPane scrollPane = new JScrollPane(textArea);
            scrollPane.setPreferredSize(new java.awt.Dimension(400, 400));
            
            JOptionPane.showMessageDialog(null, scrollPane, "Resultados de la Guerra", JOptionPane.INFORMATION_MESSAGE);

            int respuesta = JOptionPane.showConfirmDialog(null, "¿Deseas iniciar una nueva guerra desde cero?", "Jugar de nuevo", JOptionPane.YES_NO_OPTION);
            jugar = (respuesta == JOptionPane.YES_OPTION);
        }
    }
}