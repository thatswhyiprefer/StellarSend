; ModuleID = 'autocfg_07be424c7230f8e5_1.e1910149d1c66650-cgu.0'
source_filename = "autocfg_07be424c7230f8e5_1.e1910149d1c66650-cgu.0"
target datalayout = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-i128:128-n32:64-S128-ni:1:10:20"
target triple = "wasm32-unknown-unknown"

; autocfg_07be424c7230f8e5_1::probe
; Function Attrs: nounwind
define dso_local void @_ZN26autocfg_07be424c7230f8e5_15probe17h2b681e117a08d60bE() unnamed_addr #0 {
start:
; call core::f64::<impl f64>::to_int_unchecked
  %_1 = call i32 @"_ZN4core3f6421_$LT$impl$u20$f64$GT$16to_int_unchecked17hed45808a96012a1eE"(double 1.000000e+00) #3
  ret void
}

; core::f64::<impl f64>::to_int_unchecked
; Function Attrs: inlinehint nounwind
define dso_local i32 @"_ZN4core3f6421_$LT$impl$u20$f64$GT$16to_int_unchecked17hed45808a96012a1eE"(double %self) unnamed_addr #1 {
start:
; call <f64 as core::convert::num::FloatToInt<i32>>::to_int_unchecked
  %_0 = call i32 @"_ZN65_$LT$f64$u20$as$u20$core..convert..num..FloatToInt$LT$i32$GT$$GT$16to_int_unchecked17h6e6b4fc78694615aE"(double %self) #3
  ret i32 %_0
}

; <f64 as core::convert::num::FloatToInt<i32>>::to_int_unchecked
; Function Attrs: inlinehint nounwind
define internal i32 @"_ZN65_$LT$f64$u20$as$u20$core..convert..num..FloatToInt$LT$i32$GT$$GT$16to_int_unchecked17h6e6b4fc78694615aE"(double %self) unnamed_addr #1 {
start:
  %0 = alloca [4 x i8], align 4
  %1 = call i32 @llvm.wasm.trunc.signed.i32.f64(double %self)
  store i32 %1, ptr %0, align 4
  %_0 = load i32, ptr %0, align 4
  ret i32 %_0
}

; Function Attrs: nounwind memory(none)
declare i32 @llvm.wasm.trunc.signed.i32.f64(double) #2

attributes #0 = { nounwind "target-cpu"="generic" }
attributes #1 = { inlinehint nounwind "target-cpu"="generic" }
attributes #2 = { nounwind memory(none) }
attributes #3 = { inlinehint nounwind }

!llvm.ident = !{!0}

!0 = !{!"rustc version 1.94.0 (4a4ef493e 2026-03-02)"}
