import CLASES.Soldado;
import java.util.*;
public class EJERCICIO2{
    public static void main(String[] args) {
        Random rand = new Random();
        Soldado[][] Ejercito = new Soldado[10][10];
        int cant = rand.nextInt(1,11);
        incializar(Ejercito,cant);

        mostrar(Ejercito);
        OrdenCreados(Ejercito, cant);
        rankingVida(Ejercito, cant);
        SoldadoMayorVida(Ejercito);
    }
    public static void mostrar(Soldado[][] ejercito){
        System.out.println("    A | B | C | D | E | F | G | H | I | J |");
        for (int i=0;i<ejercito.length;i++){
            if (i+1<10)
                System.out.print((i+1)+" | ");
            else
                System.out.print((i+1)+"| ");
            for (int j=0;j<ejercito[i].length;j++){
                if (ejercito[i][j]==null)
                    System.out.print("  | ");
                else 
                    System.out.print(ejercito[i][j].getNombre().substring(7)+" | ");
            }
            System.out.println();
        }
    }
    public static void incializar(Soldado[][] ejercito,int cant) {
        Random rand = new Random();
        int columna,fila,vida,c=0;
            do {
            fila = rand.nextInt(0,10);
            columna = rand.nextInt(0,10);
            if (ejercito[fila][columna]==null){
                ejercito[fila][columna] = new Soldado();
                vida = rand.nextInt(1,6);
                String[] columnas = {"A","B","C","D","E","F","G","H","I","J"};
                ejercito[fila][columna].setNombre("Soldado"+c);
                ejercito[fila][columna].setFila(fila);
                ejercito[fila][columna].setColumna(columnas[columna]);
                ejercito[fila][columna].setVida(vida);
                c++;
            }
            }while(c<cant);
    }
    public static void SoldadoMayorVida(Soldado[][] ejercito){
        int posF=0,posC=0,max=0;
        for (int i=0;i<ejercito.length;i++){
            for (int j=0;j<ejercito[i].length;j++){
                if (ejercito[i][j]==null)
                    continue;
                if (ejercito[i][j].getVida()>max){
                    posF = i;
                    posC = j;
                    max = ejercito[i][j].getVida();
                }
            }
        }
        System.out.println("El soldado con mayor vida es");
        System.out.println("Nombre : Fila : Columna : Vida");
        System.out.println(ejercito[posF][posC].getNombre()+" : "+(ejercito[posF][posC].getFila()+1)+" : "+ejercito[posF][posC].getColumna()+" : "+ejercito[posF][posC].getVida());
        System.out.println();
    }
    public static void PromedioVida(Soldado[][] ejercito){
        int sum=0,cant=0;
        for (int i=0;i<ejercito.length;i++){
            for (int j=0;j<ejercito[i].length;j++){
                if (ejercito[i][j]==null)
                    continue;
                sum+=ejercito[i][j].getVida();
                cant++;
            }
        }
        System.out.println("El promedio de vidas del ejercito es: "+(sum/cant));
        System.out.println();
    }
    public static void VidaEjercito(Soldado[][] ejercito){
        int sum=0;
        for (int i=0;i<ejercito.length;i++){
            for (int j=0;j<ejercito[i].length;j++){
                if (ejercito[i][j]==null)
                    continue;
                sum+=ejercito[i][j].getVida();
            }
        }
        System.out.println("La vida del ejercito es: "+sum);
        System.out.println();
    }
    public static void OrdenCreados(Soldado[][] ejercito,int cant){
        Soldado[] copia = new Soldado[cant];
        int c=0;
        for (int i=0;i<ejercito.length;i++){
            for (int j=0;j<ejercito[i].length;j++){
                if (ejercito[i][j]==null)
                    continue;
                copia[c] = new Soldado();
                copia[c].setNombre(ejercito[i][j].getNombre());
                copia[c].setFila(ejercito[i][j].getFila());
                copia[c].setColumna(ejercito[i][j].getColumna());
                copia[c].setVida(ejercito[i][j].getVida());
                c++;
            }
        }
        OrdenarBurbujaNumero(copia);
        System.out.println("Nombre : Fila : Columna : Vida");
        for (int i=0;i<copia.length;i++){
            System.out.println(copia[i].getNombre()+" : "+(copia[i].getFila()+1)+" : "+copia[i].getColumna()+" : "+copia[i].getVida());
        }
        System.out.println();
    }
    public static void OrdenarBurbujaNumero(Soldado[] ejercito){
        Soldado copia = new Soldado();
        int num1, num2;
       for (int j=0;j<ejercito.length;j++){
            for (int i=1;i<ejercito.length;i++){
                num1= Integer.parseInt(ejercito[i-1].getNombre().substring(7));
                num2= Integer.parseInt(ejercito[i].getNombre().substring(7));
                if (num2<num1){
                    copia.setNombre(ejercito[i-1].getNombre());
                    copia.setFila(ejercito[i-1].getFila());
                    copia.setColumna(ejercito[i-1].getColumna());
                    copia.setVida(ejercito[i-1].getVida());

                    ejercito[i-1].setNombre(ejercito[i].getNombre());
                    ejercito[i-1].setFila(ejercito[i].getFila());
                    ejercito[i-1].setColumna(ejercito[i].getColumna());
                    ejercito[i-1].setVida(ejercito[i].getVida());

                    ejercito[i].setNombre(copia.getNombre());
                    ejercito[i].setFila(copia.getFila());
                    ejercito[i].setColumna(copia.getColumna());
                    ejercito[i].setVida(copia.getVida());
                }
            }
        }
    }
    public static void rankingVida(Soldado[][] ejercito,int cant){
        Soldado[] copia = new Soldado[cant];
        int c=0;
        for (int i=0;i<ejercito.length;i++){
            for (int j=0;j<ejercito[i].length;j++){
                if (ejercito[i][j]==null)
                    continue;
                copia[c] = new Soldado();
                copia[c].setNombre(ejercito[i][j].getNombre());
                copia[c].setFila(ejercito[i][j].getFila());
                copia[c].setColumna(ejercito[i][j].getColumna());
                copia[c].setVida(ejercito[i][j].getVida());
                c++;
            }
        }
        OrdenarSeleccionVida(copia);

        System.out.println("Nombre : Fila : Columna : Vida");
        for (int i=0;i<copia.length;i++){
            System.out.println(copia[i].getNombre()+" : "+(copia[i].getFila()+1)+" : "+copia[i].getColumna()+" : "+copia[i].getVida());
        }
        System.out.println();
    }
    public static void OrdenarSeleccionVida(Soldado[] ejercito) {
        int max,pos;
        Soldado copia = new Soldado();
        for (int i=0;i<ejercito.length;i++){
            max = ejercito[i].getVida();
            pos = i;
            for (int j=i;j<ejercito.length;j++){
                if (max<ejercito[j].getVida()){
                    max = ejercito[j].getVida();
                    pos = j ;
                }
            }
            copia.setNombre(ejercito[i].getNombre());
            copia.setFila(ejercito[i].getFila());
            copia.setColumna(ejercito[i].getColumna());
            copia.setVida(ejercito[i].getVida());

            ejercito[i].setNombre(ejercito[pos].getNombre());
            ejercito[i].setFila(ejercito[pos].getFila());
            ejercito[i].setColumna(ejercito[pos].getColumna());
            ejercito[i].setVida(ejercito[pos].getVida());

            ejercito[pos].setNombre(copia.getNombre());
            ejercito[pos].setFila(copia.getFila());
            ejercito[pos].setColumna(copia.getColumna());
            ejercito[pos].setVida(copia.getVida()); 
        }
    }
}