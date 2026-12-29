suppressMessages(library(jsonlite)); df <- read.csv("../datasets/training-program.csv")
suppressMessages(library(sandwich)); a <- lm(wage~training,df); b <- lm(wage~training+education+age,df); f <- lm(wage~training+education+age+motivation,df)
p <- fitted(glm(training~education+age+motivation,binomial,df)); w <- ifelse(df$training==1,1/p,1/(1-p)); t <- df$training==1
cat(toJSON(list(raw=coef(a)[[2]], partial=coef(b)[[2]], full=coef(f)[[2]], se_full=sqrt(vcovHC(f,"HC3")[2,2]), ipw=weighted.mean(df$wage[t],w[t])-weighted.mean(df$wage[!t],w[!t]), max_weight=max(w)), auto_unbox=TRUE, digits=8), "\n")
